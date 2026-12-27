import {reviewZones} from './review-input'
import {randomUUID} from 'node:crypto'
import type {
  LegalReviewRequest,
  LegalReviewResponse,
  ReviewEvidence,
  ReviewRelation,
  ReviewBranch,
  ReviewTopic,
  ReviewRole,
} from '@archi/types'
import type {Catalog, Topic, Zone} from './catalog'

type Slot = [ReviewRole, string]
const slots = (t: Topic): Slot[] =>
  Object.entries(t.mapping).flatMap(([role, list]) =>
    list.map((key): Slot => [role as ReviewRole, key]),
  )
const required = (keys: string[], role: ReviewRole = '필수'): Slot[] =>
  keys.map((key) => [role, key])
const missingArea = '관할과 용도지역을 확인한 뒤 해당 지역 원문을 확보하세요.'
export const explore = (
  data: Catalog,
  req: LegalReviewRequest,
): LegalReviewResponse => {
  const {catalog, generationId, knownAt, topics, refs, edges, routes: r} = data
  const {
    asOf,
    jurisdiction,
    uses,
    eventDate,
    parcel,
    address,
    siteM2,
    buildingM2,
    grossM2,
    farAreaM2,
    districtPlan,
    notice,
    sharedM2,
    previousRunId,
    changeReason,
    nodeBudget = 200,
  } = req
  const runId = randomUUID()
  const areaKnown = jurisdiction === '5670000'
  const {
    keys: zoneKeys,
    areas,
    needsAreas,
    historyEligible,
  } = reviewZones(req, r)
  const useKeys = [...new Set(uses ?? [])]
  const planZones = zoneKeys.length ? zoneKeys : [null]
  const multi = zoneKeys.length > 1
  const mixed = useKeys.length > 1
  const directOnly =
    Boolean(jurisdiction && !areaKnown) ||
    Boolean(zoneKeys.some((z) => !['A', 'B'].includes(z))) ||
    Boolean(asOf && asOf !== data.sourceKnownAt.slice(0, 10))
  const pendingPaths: LegalReviewResponse['pendingPaths'] = []
  const questions = new Set<string>()
  const unknownInputs = Object.entries({
    주소: address,
    필지: parcel,
    관할: jurisdiction,
    지역: zoneKeys.length,
    용도: useKeys.length,
    기준일: asOf,
    기준사건일: eventDate,
    대지면적: siteM2,
    건축면적: buildingM2,
    연면적: grossM2,
    용적률산정면적: farAreaM2,
    ...(mixed ? {공용면적: sharedM2} : {}),
    ...(needsAreas ? {구역별면적: areas} : {}),
  })
    .filter(
      ([k, v]) => v == null || v === '' || (['지역', '용도'].includes(k) && !v),
    )
    .map(([k]) => k)
  if (!parcel || !address || !jurisdiction)
    questions.add('주소·필지와 관할 기관은 어디인가요?')
  if (!zoneKeys.length)
    questions.add('용도지역과 법정 구역 경계를 확인해 주세요.')
  if (!useKeys.length) questions.add('계획한 세부 용도와 업종은 무엇인가요?')
  if (!asOf || !eventDate)
    questions.add('조회 기준일과 실제 신청·접수·허가·변경일은 언제인가요?')
  if (grossM2 == null || farAreaM2 == null)
    questions.add('연면적과 용적률 산정용 연면적을 각각 확인해 주세요.')
  if (needsAreas && !areas)
    questions.add(
      '서로 다른 용도지역마다 입력 순서대로 교차면적을 한 개씩 확인해 주세요.',
    )
  if (multi)
    questions.add(
      '법정 구역 경계·교차면적·도로변 여부와 구역별 예외 근거는 무엇인가요? 전체 상한과 가중 여부는 보류합니다.',
    )
  if (mixed)
    questions.add(
      '세부 업종·주택 유형·층별 면적과 공용면적 배분 및 합산 근거는 무엇인가요?',
    )
  if (siteM2 != null || buildingM2 != null)
    questions.add(
      '규모별 예외의 조문과 도로 성격·폭·접한 길이를 확인해 주세요.',
    )
  const impacted =
    districtPlan || notice ? ['용도', '건축선', '높이', '건폐율', '용적률'] : []
  if (impacted.length)
    questions.add(
      '관할 도시계획 담당부서에서 고시번호·변경 이력·결정조서·도면·시행지침을 확인해 주세요. 제목만으로 적용 여부를 알 수 없습니다.',
    )
  // 한도와 무관하게 전체 항목을 먼저 등록한다.
  const items: ReviewTopic[] = topics.map((t) => ({
    code: t.code,
    label: t.label,
    version: t.version,
    inputs: t.inputs,
    reason: t.reason,
    question: t.question,
    nextCheck:
      !areaKnown && ['01', '04', '05', '08', '09'].includes(t.code)
        ? missingArea
        : t.code === '08'
          ? '대지 규모와 조경 예외를 함께 확인하세요.'
          : t.code === '01' && (zoneKeys.length !== 1 || zoneKeys[0] !== 'A')
            ? '구역별 허용 목록과 별표의 층수·제외 업종을 따로 확인하세요.'
            : t.hold,
    applicability: '미확인',
    verdict: '보류',
    support: directOnly ? '직접 검색만' : t.support,
    branches: [],
  }))
  const registrationComplete =
    items.length === 14 && new Set(items.map((i) => i.code)).size === 14
  const visited = new Set<string>()
  const started = performance.now()
  const condition = JSON.stringify([
    siteM2,
    buildingM2,
    grossM2,
    farAreaM2,
    sharedM2,
    areas,
    parcel,
    address,
    districtPlan,
    notice,
  ])
  let confirmed = 0,
    unresolved = 0,
    remaining = 0
  const routes: ReviewBranch[] = []
  const branch = (
    key: string,
    zone: string | null,
    use: string | null,
    entries: Slot[],
    question: string,
    row: string | null = null,
  ): ReviewBranch => {
    const evidence: ReviewEvidence[] = []
    const relations: ReviewRelation[] = []
    const pending = (ref: string, reason: string, nextQuestion = question) => {
      pendingPaths.push({
        key: [key, zone ?? '지역미정', use ?? '용도미정', ref].join('/'),
        reason,
        nextQuestion,
      })
    }
    const walk = (
      ref: string,
      role: ReviewRole,
      relation: string,
      ancestors: Set<string>,
    ) => {
      const v = refs[ref]
      const local =
        v.jurisdiction && v.jurisdiction !== 'KR'
          ? v.jurisdiction
          : /^C[AP]|^OLD/.test(ref)
            ? '5670000'
            : null
      const unknownZone =
        key === '01' && zone !== 'A' && zone !== 'B' && r.A.use.includes(ref)
      const blocked = unknownZone || Boolean(local && local !== jurisdiction)
      const future = Boolean(asOf && v.effective && v.effective > asOf)
      const id = JSON.stringify([
        runId,
        key,
        v.fragmentId ?? ref,
        relation,
        zone,
        jurisdiction,
        use,
        eventDate,
        asOf,
        condition,
      ])
      if (ancestors.has(id) || ancestors.has(ref)) {
        pending(ref, '순환 참조 중단 · 미완료')
        return '순환' as const
      }
      if (
        visited.has(id) ||
        evidence.some((e) => e.ref === ref && e.role === role)
      )
        return '병합' as const
      const limit =
        visited.size >= nodeBudget
          ? '노드 한도'
          : performance.now() - started >= 300
            ? '시간 한도'
            : null
      if (!limit) visited.add(id)
      const why =
        limit ??
        (blocked ? missingArea : future ? '기준일 이후 판본' : v.reason)
      const valid = !why && v.fragmentId !== null
      const state = limit ? '미완료' : valid ? '위치확인' : '미확인'
      const needed = blocked
        ? '해당 관할 원문'
        : v.files && v.files !== '-'
          ? '동일 판본 첨부와 표행·비고 확인'
          : v.path + ' 원문과 효력·경과조치 확인'
      if (limit) remaining++
      else if (valid) confirmed++
      else unresolved++
      if (!valid) pending(ref, why ?? '근거 미확인', question)
      evidence.push({
        ref,
        role,
        state,
        title: blocked ? null : (v.title ?? null),
        path: blocked ? '관할별 필요 근거' : v.path,
        serial: blocked ? null : (v.serial ?? null),
        effective: blocked ? null : (v.effective ?? null),
        jurisdiction: blocked ? null : (v.jurisdiction ?? local),
        fragmentId: valid ? v.fragmentId : null,
        unitId: valid ? v.unitId : null,
        editionId: valid ? v.editionId : null,
        contentHash: valid ? v.contentHash : null,
        excerpt: valid ? v.excerpt : null,
        url: valid ? (v.official ?? null) : null,
        reason:
          why ??
          role +
            ' 위치 확인 · 효력과 적용 조건 미검토' +
            (v.P_state === 'Q' ? ' · 첨부 원파일 미확인' : ''),
        needed,
        nextQuestion: question,
      })
      if (limit || blocked || future) return state
      const next = new Set(ancestors).add(id).add(ref)
      for (const edge of edges.filter(
        (e) =>
          (e.context === key ||
            (key === 'MIX' &&
              r.MIX.includes(e.src) &&
              r.MIX.includes(e.target))) &&
          e.src === ref,
      )) {
        if (relations.some((link) => link.id === edge.id)) continue
        const link: ReviewRelation = {
          id: edge.id,
          kind: edge.kind,
          src: edge.src,
          target: edge.target,
          note:
            key === '01' &&
            edge.kind === '별표' &&
            !useKeys.some((value) => edge.note.includes(value)) &&
            !zoneKeys.some(
              (value) =>
                (value === 'A' || value === 'B') &&
                edge.note.includes(r[value].zone),
            )
              ? '계획 용도에 해당하는 표행 확인 필요'
              : edge.note,
          state: '미확인',
        }
        relations.push(link)
        const result = walk(
          edge.target,
          entries.find((x) => x[1] === edge.target)?.[0] ?? role,
          edge.kind,
          next,
        )
        if (result !== '병합') link.state = result
        else
          link.state =
            evidence.find((x) => x.ref === edge.target)?.state ?? '미확인'
      }
      return state
    }
    for (const [role, ref] of entries) walk(ref, role, role, new Set())
    return {
      key,
      zone,
      use,
      row,
      ruleId: row ? (refs[row].ruleId ?? null) : null,
      status:
        evidence.some((e) => e.state === '미완료') ||
        relations.some((e) => e.state === '순환')
          ? '미완료'
          : '미확인',
      evidence,
      requests: [
        ...(areaKnown
          ? [
              ['CA30', 'CAB3'],
              ['CP14', 'CPB6'],
            ]
          : []),
        ...r.계획영향.slice(1).map((k) => [r.계획영향[0], k]),
      ]
        .filter(([a, b]) =>
          [a, b].every((k) => evidence.some((e) => e.ref === k)),
        )
        .map(([src, target]) => ({
          src,
          target,
          reason: '원문 미확보 · 자료 요청 경로',
        })),
      relations,
    }
  }
  for (const item of items) {
    const t = topics.find((v) => v.code === item.code)!
    const {code, question} = t
    questions.add(question)
    const byUse = ['05', '07'].includes(code)
    const scope =
      byUse && useKeys.length
        ? [...useKeys, ...(mixed ? ['합산'] : [])]
        : [useKeys.join(' + ') || null]
    for (const zone of code === '01'
      ? planZones
      : [zoneKeys.join(' + ') || null]) {
      const plan: Zone | undefined =
        zone === 'B' ? r.B : zone === 'A' ? r.A : undefined
      const entries = slots(t).map(([role, ref]): Slot => {
        const pos = r.A.use.indexOf(ref)
        return [role, plan && pos >= 0 ? plan.use[pos] : ref]
      })
      for (const e of edges.filter(
        (e) => e.context === code && e.kind === '이동',
      ))
        entries.push(['참고', e.src])
      for (const use of scope)
        item.branches.push(branch(code, zone, use, entries, question))
    }
  }
  for (const z of planZones) {
    const plan = z === 'A' ? r.A : z === 'B' ? r.B : undefined
    if (plan && areaKnown && !directOnly)
      routes.push(
        branch(z!, z, null, required(plan.use, '조건'), items[0].question),
      )
    if (!directOnly) {
      for (const key of ['BCR', 'FAR', 'exceptions'] as const) {
        const row = plan && areaKnown && key !== 'exceptions' ? plan[key] : null
        const arr = required(r[key], key === 'exceptions' ? '예외' : '필수')
        if (row) arr.push(['필수', row])
        routes.push(
          branch(
            key,
            z,
            null,
            arr,
            '지역별 상한과 완화 단서 및 산정 면적의 근거는 무엇인가요?',
            row,
          ),
        )
      }
    }
  }
  if (multi)
    routes.push(
      branch(
        'MIX',
        zoneKeys.join(' + '),
        null,
        required(r.MIX),
        '법정 구역별 면적과 도로변 여부는 무엇인가요?',
      ),
    )
  if (impacted.length)
    routes.push(
      branch(
        '계획영향',
        null,
        null,
        required(r.계획영향),
        '고시·조서·도면·시행지침을 확보했나요?',
      ),
    )
  if (!historyEligible && jurisdiction === refs[r.이전.refs[0]].jurisdiction)
    questions.add(
      '해당 용도지역과 경계를 확인하고 지역별 조문을 직접 검색해 주세요.',
    )
  for (const key of ['이전', '이후'] as const) {
    const period = r[key]
    if (
      historyEligible &&
      jurisdiction === refs[period.refs[0]].jurisdiction &&
      asOf === period.asOf
    ) {
      routes.push(
        branch(
          key,
          zoneKeys.join(' + ') || null,
          null,
          required(period.refs),
          '신청 사건과 개정 부칙 전문을 확인했나요?',
        ),
      )
      questions.add(
        '개정 부칙 전문과 신청 사건을 확인하세요. 직접 검색과 연혁 비교만 가능합니다.',
      )
      if (key === '이후') {
        const prev = r.이전.refs.map((k) => refs[k])
        for (const name of period.refs) {
          const current = refs[name]
          const previous = prev.find((v) => v.path === current.path)
          if (previous && previous.contentHash !== current.contentHash) {
            const added =
              current.excerpt?.includes('성장관리계획') &&
              !previous.excerpt?.includes('성장관리계획')
            questions.add(
              current.path +
                (added ? ' 성장관리계획 단서 신설' : ' 문구 변경') +
                ' · 적용 시점 확인 필요',
            )
          }
        }
      }
    }
  }
  const unknownBranches = Object.entries({
    관할: !jurisdiction,
    지역: !zoneKeys.length,
    용도: !useKeys.length,
  })
    .filter(([, v]) => v)
    .map(([k]) => k)
  return {
    unknownBranches,
    runId,
    previousRunId: previousRunId ?? null,
    changeReason: changeReason ?? null,
    generationId,
    knownAt,
    sourceKnownAt: data.sourceKnownAt,
    version: data.version,
    catalog,
    asOf,
    jurisdiction,
    registrationComplete,
    complete: false,
    automaticComparison: false,
    directOnly,
    items,
    routes,
    questions: [...questions],
    unknownInputs,
    impacted,
    pendingPaths,
    progress: {visited: visited.size, confirmed, unresolved, remaining},
  }
}
