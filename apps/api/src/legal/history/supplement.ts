import type {DataSource} from 'typeorm'
import type {
  LegalReviewRequest,
  LegalReviewResponse,
  ReviewEvidence,
  ReviewFreshness,
  ReviewLink,
  ReviewRelation,
} from '@archi/types'
import {questions} from './conditions'

export const freshness = async (
  db: DataSource,
  area: string | null,
): Promise<ReviewFreshness> => {
  const [row] = await db.query(
    `SELECT id::int "generationId",published "publishedAt",
 (SELECT coalesce(jsonb_agg(s ORDER BY scope),'[]') FROM stage.refresh_scopes s
 WHERE split_part(scope,'/',1)='전체' OR $1::text IS NULL OR split_part(scope,'/',2)=$1) scopes
 FROM search.generation WHERE state='활성'`,
    [area],
  )
  const scopes: ReviewFreshness['scopes'] = row?.scopes ?? []
  for (const scope of ['전체', ...(area ? ['관할/' + area] : [])]) {
    if (!scopes.some((s) => s.scope === scope))
      scopes.push({
        scope,
        topic: null,
        lastAttemptAt: null,
        lastFailureAt: null,
        lastSuccessAt: null,
        failure: null,
        retryAt: null,
        retries: null,
        state: '미확인',
        holds: [],
      })
  }
  const [setting] = await db.query(
    'SELECT enabled,schedule FROM stage.refresh_setting',
  )
  const schedule = setting?.schedule?.trim()
  return {
    enabled: setting?.enabled ?? false,
    schedule: schedule || '일정 미등록',
    scheduleRegistered: Boolean(schedule),
    generationId: row?.generationId ?? null,
    publishedAt: row?.publishedAt ?? null,
    scopes,
  }
}

interface Source extends Pick<
  ReviewEvidence,
  | 'title'
  | 'serial'
  | 'fragmentId'
  | 'editionId'
  | 'unitId'
  | 'path'
  | 'contentHash'
  | 'excerpt'
  | 'jurisdiction'
  | 'effective'
> {
  source: number
}
export const supplement = async (
  db: DataSource,
  input: LegalReviewRequest,
  result: LegalReviewResponse,
  record: ReviewFreshness,
) => {
  const {jurisdiction, asOf, repeal} = input
  const checks = questions(input)
  const source: Source[] = await db.query(
    `SELECT * FROM stage.condition_source WHERE effective::date<=$1::date AND (jurisdiction='KR' OR jurisdiction=$2) ORDER BY source`,
    [asOf, jurisdiction],
  )
  const evidence = new Map<string, ReviewEvidence>()
  for (const row of source) {
    const {source: id, ...location} = row
    const ref = 'P' + id
    evidence.set(ref, {
      ...location,
      ref,
      role: '조건',
      state: '위치확인',
      url: null,
      reason: '동결 원문 위치 확인 · 적용과 효력 검수 보류',
      needed: '법적 기준일·사건일 및 부칙',
      nextQuestion: '판본과 적용 조건을 확인했나요?',
    })
  }
  const links: ReviewLink[] = []
  const pendingLinks: ReviewRelation[] = []
  if (repeal) {
    const pairs: {
      previous_source: number
      current_source: number
      reason: string
    }[] = await db.query(
      'SELECT * FROM stage.lineage_candidate WHERE scenario=$1 ORDER BY previous_source,current_source',
      [repeal],
    )
    for (const pair of pairs) {
      const {previous_source, current_source, reason} = pair
      const previous = evidence.get('P' + previous_source),
        current = evidence.get('P' + current_source)
      // 관할·기준일에 해당하는 한쪽만 확인되면 반대쪽을 확인한 조각으로 만들지 않는다.
      if (!previous && !current) continue
      if (!previous || !current) {
        const src = previous_source > 0 ? 'P' + previous_source : '종전 미확보'
        const target = current_source > 0 ? 'P' + current_source : '후속 미확보'
        const id = src + '→' + target
        const note =
          reason +
          ' · ' +
          (!previous ? '종전' : '후속') +
          ' 판본 원문 미확보 또는 기준일 미확인 · 승계 보류'
        const nextQuestion = '미확보 판본과 신구대조표·부칙을 확인해 주세요.'
        pendingLinks.push({
          id,
          src,
          target,
          kind: repeal,
          note,
          state: '미완료',
        })
        checks.push({
          topic: '판본관계',
          condition: repeal + ' · ' + id + ' 미완료',
          reason: note,
          question: nextQuestion,
          refs: [previous?.ref ?? current!.ref],
          status: '보류',
        })
        result.pendingPaths.push({
          key: '판본관계/지역미정/용도미정/' + id,
          reason: note,
          nextQuestion,
        })
        continue
      }
      links.push({previous, current, relation: '대조후보', reason})
      checks.push({
        topic: '판본관계',
        condition: repeal,
        reason,
        question: '격리 기술 대조용 후보입니다. 공식 승계 관계는 미확인입니다.',
        refs: [previous.ref, current.ref],
        status: '보류',
      })
    }
  }
  for (const check of checks) {
    const refs = check.refs.filter((ref) => evidence.has(ref))
    if (refs.length !== check.refs.length)
      check.reason += ' · 기준일 원문 미확인'
    check.refs = refs
  }
  for (const [topic, code] of [
    ['직통계단', '07'],
    ['도로', '03'],
    ['폐지', '14'],
    ['판본관계', '14'],
  ]) {
    const same = checks.filter((c) => c.topic === topic)
    if (!same.length) continue
    const item = result.items.find((i) => i.code === code)!
    const refs = [...new Set(same.flatMap((c) => c.refs))]
    item.branches.push({
      key: topic,
      zone: null,
      use: null,
      row: null,
      ruleId: null,
      status: topic === '판본관계' && pendingLinks.length ? '미완료' : '미확인',
      relations: topic === '판본관계' ? pendingLinks : [],
      requests: same.map((c) => ({
        src: c.condition,
        target: c.question,
        reason: c.reason,
      })),
      evidence: refs.map((ref) => evidence.get(ref)!),
    })
  }
  result.questions = [
    ...new Set([...result.questions, ...checks.map((c) => c.question)]),
  ]
  result.supplement = {
    checks,
    links,
    pendingLinks,
    freshness: record,
    modelNotice: null,
  }
  return result
}
