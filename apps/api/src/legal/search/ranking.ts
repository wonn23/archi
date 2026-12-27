import type {LegalSearchItem} from '@archi/types'
import {compact, parseQuery} from './query'

export interface Title {
  doc: number
  edition: number | null
  work: number | null
  title: string
  serial: string
  effective: string
  jurisdiction: string
  authority: string
  kind: string
  partial: boolean
  issue: string | null
}
export interface Hit {
  filePending: boolean
  id: number
  edition: number
  path: string
  body: string
  digest: string
  deleted: boolean
}
export const context = (
  query: string,
  asOf: string,
  area: string,
  titles: Title[],
) => {
  const parsed = parseQuery(query)
  const {name, path} = parsed
  const label = (s: string) => compact(s).replace(/\[제명개정.*$/, '')
  const named = titles.filter((t) => name === label(t.title))
  const missingTitle = parsed.explicitTitle && !named.length
  const scope =
    named.length || missingTitle
      ? named
      : titles.filter((t) => !name || label(t.title).includes(name))
  const exact = Boolean(path || named.length)
  const selected = exact ? scope : titles
  const inArea = (t: Title) =>
    !area ||
    t.jurisdiction === area ||
    t.authority.includes(area) ||
    (area === '전국' && t.jurisdiction === 'KR')
  const conflict = Boolean(
    area &&
    named.length &&
    named.every((t) => t.jurisdiction !== 'KR' && !inArea(t)),
  )
  const allowed = selected.filter(
    (t) => exact || !area || t.jurisdiction === 'KR' || inArea(t),
  )
  const latest = new Map<number, string>()
  for (const t of allowed)
    if (
      t.work &&
      t.effective <= asOf &&
      t.effective > (latest.get(t.work) ?? '')
    )
      latest.set(t.work, t.effective)
  const byId = new Map(allowed.map((t) => [t.edition, t]))
  const old = (t: Title) =>
    Boolean(t.work && t.effective < (latest.get(t.work) ?? ''))
  const future = (t: Title) => t.effective > asOf
  return {
    parsed,
    missingTitle,
    exact,
    allowed,
    scope,
    conflict,
    asOf,
    area,
    byId,
    old,
    future,
    inArea,
  }
}
type Context = ReturnType<typeof context>
const excerpt = (body: string, words: string[]) => {
  const index = words.map((w) => body.indexOf(w)).find((i) => i >= 0) ?? 0
  return body.slice(Math.max(0, index - 45), index + 200)
}
export const rank = (ctx: Context, hits: Hit[]) => {
  const {
    exact,
    missingTitle,
    allowed,
    scope,
    byId,
    old,
    future,
    parsed,
    conflict,
    area,
    inArea,
  } = ctx
  const {words, path, question, name} = parsed
  const missing = new Set<string>()
  if (question) missing.add(question)
  if (conflict)
    missing.add('명시한 관할이 계획 관할과 다릅니다. 계획에 적용하지 않습니다.')
  if (!area && !exact) missing.add('대지 관할 확인 필요')
  if (!exact && name === '공지')
    missing.add('대지 안의 공지와 공개공지 중 검색할 주제를 선택하세요.')
  if (missingTitle)
    missing.add('요청한 법규의 판본 미확보 · 정식 명칭과 원문 확인 필요')
  else if (exact && !allowed.length)
    missing.add('해당 법령명·법종의 판본 미확보 또는 명칭 확인 필요')
  if (path && !name) missing.add('법령명과 법종 선택 필요')
  if (allowed.length && allowed.every(future))
    missing.add('기준일 이전 연혁 확인 필요')
  if (/피난계단/.test(name))
    missing.add('피난·방화구조 기준 규칙 제9조 원본 미확보')
  if (/건축선|도로후퇴/.test(name)) missing.add('필지별 지정고시·도면 미확인')
  if (area === '5670000' || area.includes('창원')) {
    if (/주차/.test(name))
      missing.add('창원시 주차장 설치 및 관리 조례와 별표 6 미확보')
    if (/공지|일조|건축선|도로후퇴/.test(name))
      missing.add('창원시 건축 조례와 별표 3 미확보')
  }
  const rows: {score: number; item: LegalSearchItem}[] = []
  const add = (t: Title, h: Hit | null, points: number, reason: string) => {
    const time = future(t) ? '시행예정' : old(t) ? '연혁' : '효력 미확인'
    const status = !h ? '본문 미수집' : h.deleted ? '삭제 표시' : time
    const reasons = [reason]
    if (t.partial) reasons.push('부분 판본 · 첨부 또는 원본 확인 필요')
    if (t.issue) reasons.push(t.issue)
    if (conflict) reasons.push('계획 관할과 다름 · 적용 미검토')
    if (time === '시행예정') reasons.push('기준일 이후 판본')
    if (
      time === '연혁' ||
      (t.work &&
        allowed.some((v) => v.work === t.work && v.effective > t.effective))
    )
      reasons.push('연혁 확인 필요')
    if (h?.filePending) reasons.push('본문 확인 · 첨부 원본 미확인')
    if (missingTitle)
      reasons.push('다른 법규에서 요청 명칭을 언급한 부분입니다.')
    const scopeName =
      missingTitle || (area && !inArea(t) && t.jurisdiction !== 'KR' && !exact)
        ? '관련 근거'
        : '검색 범위'
    const score =
      points - (future(t) ? 4000 : old(t) ? 2000 : 0) - (h?.deleted ? 1000 : 0)
    rows.push({
      score,
      item: {
        workId: t.work,
        editionId: t.edition,
        fragmentId: h?.id ?? null,
        serial: t.serial,
        path: h?.path ?? '',
        title: t.title,
        effective: t.effective,
        jurisdiction: t.jurisdiction,
        authority: t.authority,
        url:
          'https://www.law.go.kr/LSW/' +
          (t.kind === '법령'
            ? 'lsInfoP.do?lsiSeq='
            : 'ordinInfoP.do?ordinSeq=') +
          encodeURIComponent(t.serial) +
          (t.kind === '법령' ? '&efYd=' + t.effective.replaceAll('-', '') : ''),
        match: h ? excerpt(h.body, words) : '',
        reasons,
        applicability: '미검토',
        status,
        partial: t.partial,
        scope: scopeName,
        contentHash: h?.digest ?? null,
      },
    })
  }
  for (const h of hits) {
    const t = byId.get(h.edition)
    if (!t) continue
    const p = compact(h.path)
    if (exact) {
      if (!path && future(t)) continue
      if (
        path &&
        !(
          p === path ||
          p.startsWith(path + '제') ||
          p.startsWith(path + '본문행')
        )
      )
        continue
      add(
        t,
        h,
        p === path
          ? 1000
          : !path && /^제\d+조\(용도지역.*건폐율\)/.test(compact(h.body))
            ? 850
            : 500 - p.length,
        path ? '법령·조문 위치 일치' : '법령명 일치',
      )
      continue
    }
    const body = compact(h.body)
    const heading =
      body.match(/^제\d+조(?:의\d+)?\(([^)]+)\)/)?.[1] ??
      (p.startsWith('별표') ? body.slice(0, 130) : '')
    const head = words.find((w) => heading.includes(w))
    const main = /^제\d+조(?:의\d+)?$/.test(p)
    const annex = /^별표\d+$/.test(p)
    const local = t.jurisdiction !== 'KR'
    let score =
      (head ? 360 : 0) +
      (main ? 110 : annex ? 80 : 0) +
      (body.includes(words[0]) ? 55 : 0)
    if (head?.includes(words[0]) || heading.includes(name)) score += 35
    if (name.includes('용적률') && heading.includes('면적등의산정방법'))
      score += 160
    if (name.includes('장애인') && name.includes('주차')) {
      if (/^장애인전용주차구역(등)?$/.test(heading)) score += 450
      if (
        t.title.startsWith('주차장법') &&
        ((annex && body.includes('장애인전용주차구역')) ||
          heading.includes('주차구획'))
      )
        score += 350
      if (heading === '대상시설' && body.includes('편의시설')) score += 470
    }
    if (local) score += area ? 45 : -90
    if (t.title === '건축법') score += 100
    if (t.title === '건축법 시행령') score += 65
    if (t.title.startsWith('국토의 계획'))
      score += t.title.endsWith('법률') ? 80 : 50
    if (
      name.includes('주차') &&
      t.title.startsWith(name.includes('장애인') ? '장애인' : '주차장법')
    )
      score += 160
    if (/완화|특례|예외/.test(heading)) score -= 25
    if (local && area && /건폐율|용적률/.test(name) && heading.includes(name))
      score += 45
    if (annex && local && area) score += 5
    if (name.includes('주차')) {
      if (annex && /부설주차장|전용주차구역|편의시설/.test(body)) score += 145
      if (/설치기준|설치대상|설치지정/.test(heading)) score += 80
      if (/관리방법|면제|용도변경|주차표지|방해행위|설치계획서/.test(heading))
        score -= 230
      if (
        name.includes('장애인') &&
        /대상시설|주차구획|편의시설의종류|편의시설의세부기준/.test(heading)
      )
        score += 170
    }
    if (name.includes('근린생활시설') || name === '도로후퇴') {
      if (t.title.startsWith('건축법') && heading === '정의') score += 500
      if (/용도별건축물|도로의구조와너비/.test(heading)) score += 450
    }
    add(
      t,
      h,
      score,
      head ? '표제·주제어 일치 · ' + head : '본문 또는 관련 구절 일치',
    )
  }
  for (const t of scope)
    if (
      allowed.includes(t) &&
      (!t.edition || !hits.some((h) => h.edition === t.edition))
    ) {
      if (!t.edition) {
        missing.add('본문 미수집 · 동일 판본 원본 확보 요청')
        add(t, null, 200, '목록 제목만 확인')
      }
    }
  rows.sort(
    (a, b) =>
      b.score - a.score ||
      Number(b.item.effective?.replaceAll('-', '')) -
        Number(a.item.effective?.replaceAll('-', '')) ||
      (a.item.fragmentId ?? 0) - (b.item.fragmentId ?? 0),
  )
  if (path && !rows.some((r) => r.item.fragmentId))
    missing.add('정확 위치 없음 · 번호 오타, 폐지 또는 미수집 여부 확인')
  if (rows.slice(0, 10).some((r) => r.item.partial))
    missing.add('부분 판본 · 첨부 및 누락 자료 확인 필요')
  if (rows.length) missing.add('조문별 효력과 경과조치 확인 필요')
  return {
    items: rows.map((r) => r.item),
    missing: [...missing],
    suggestions: parsed.suggestions,
  }
}
