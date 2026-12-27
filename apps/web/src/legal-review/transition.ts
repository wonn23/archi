export const features = {
  internal: '내부 검토',
  search: '직접 검색',
  related: '관련 근거',
  comparison: '일반 상한 비교',
}
export const phases = {
  live: '훈련 종료 시점',
  initial: '전환 전',
  active: '전환 후',
  partial: '부분 장애',
  revised: '호환 불가 정정',
  restored: '복귀 후',
}
export type Selection = {
  jurisdiction: string
  topic: string
  feature: keyof typeof features
  phase: keyof typeof phases
}
type Snapshot = Selection & {
  version: string
  supported: boolean
  route: string
  collector: string
  asOf: string | null
  legacyAsOf: string | null
  generationId: number | null
  stale: boolean
  automaticComparison: boolean
  comparison: unknown
  pending: number
  holds: number
  reason: string
  directUrl: string
  evidence: {
    title: string
    path: string
    serial: string
    fragmentId: number | null
  }[]
}
export const direct = 'https://www.law.go.kr/'
const count = (n: number) => Number.isSafeInteger(n) && n >= 0
const positive = (n: number | null) => n !== null && count(n) && n > 0
const text = (s: string) => typeof s === 'string' && s.trim().length > 0
const validDay = (day: string | null) =>
  day === null ||
  (typeof day === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(day) &&
    Number.isFinite(Date.parse(day)) &&
    new Date(day).toISOString().slice(0, 10) === day)
export const validateSnapshot = (data: Snapshot, query: Selection) => {
  const {jurisdiction, feature, topic, phase} = query
  const {
    supported,
    route,
    collector,
    asOf,
    legacyAsOf,
    generationId,
    stale,
    automaticComparison,
    comparison,
    pending,
    holds,
    reason,
    directUrl,
    evidence,
  } = data
  const serial =
    jurisdiction === '5670000'
      ? '2110201'
      : jurisdiction === '5250000'
        ? '2198341'
        : null
  if (
    data.version !== 'S6-A-v2' ||
    data.jurisdiction !== jurisdiction ||
    data.topic !== topic ||
    data.phase !== phase ||
    data.feature !== feature ||
    supported !== (!!serial && topic === '건폐율') ||
    automaticComparison !== false ||
    comparison !== null ||
    directUrl !== direct ||
    !text(reason) ||
    typeof stale !== 'boolean' ||
    !count(pending) ||
    !count(holds) ||
    !['기존', '신규', '정지'].includes(collector) ||
    !['기존', '신규', '보류'].includes(route) ||
    ((!supported || feature === 'comparison') && route !== '보류') ||
    !validDay(asOf) ||
    !validDay(legacyAsOf) ||
    (!supported && (asOf !== null || legacyAsOf !== null)) ||
    (route === '기존' &&
      asOf !== null &&
      legacyAsOf !== null &&
      asOf !== legacyAsOf) ||
    (route === '신규' ? !positive(generationId) : generationId !== null) ||
    !Array.isArray(evidence) ||
    evidence.length !== (route === '보류' ? 0 : 2) ||
    evidence.some(
      (e) =>
        e.serial !== serial ||
        !text(e.title) ||
        !text(e.path) ||
        (route === '신규' ? !positive(e.fragmentId) : e.fragmentId !== null),
    )
  )
    throw new Error('조회 조건과 근거가 일치하지 않습니다. 다시 조회하세요.')
  return data
}
export const loadTransition = async (query: Selection, signal: AbortSignal) => {
  const res = await fetch(
    '/api/legal/transition?' + new URLSearchParams(query),
    {
      signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]),
      redirect: 'error',
      cache: 'no-store',
    },
  )
  if (!res.ok)
    throw new Error(
      res.status === 400
        ? '관할 코드와 분야, 기능, 시점을 확인하세요.'
        : res.status === 404
          ? '아직 저장되지 않은 훈련 시점입니다. 다른 시점을 선택하세요.'
          : '조회할 수 없습니다. 잠시 후 다시 시도하세요.',
    )
  return validateSnapshot(await res.json(), query)
}
