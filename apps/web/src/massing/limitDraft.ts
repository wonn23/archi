/** 상한 확인 창의 입력 상태와, 그 상태에서 확정한 상한을 만드는 규칙. */
import {
  type ConfirmedLimit,
  type ConfirmedLimits,
  confirmLimit,
  defaultHeight,
  type Evidence,
  type FoundHeight,
  type FoundLimit,
  type FoundMetric,
  type FoundZone,
  NO_EVIDENCE,
} from './massingLimits'

export interface MetricDraft {
  /** 조건에 따라 상한이 갈릴 때 고른 조건 */
  condition: string | null
  /** 직접 고친 값. 고치지 않았으면 undefined이고 찾은 값을 쓴다 */
  value?: number | null
  evidence: Evidence
}

/** 조문의 id, 직접 입력, 비워 두기 가운데 하나. 고르지 않았으면 undefined */
export const CUSTOM = '직접입력'
export const NONE = '비움'

export interface HeightDraft {
  choice?: string
  value: number | null
  evidence: Evidence
}

export interface LimitDraft {
  /** 고른 용도지역. 하나뿐이면 고르지 않아도 된다 */
  zone: string | null
  buildingUse: string
  siteArea: number | null
  coverage: MetricDraft
  far: MetricDraft
  floors: HeightDraft
  height: HeightDraft
}

export interface LimitContext {
  zones: FoundZone[]
  /** 용도지역을 읽지 못해 시행령 목록에서 고르는지. 하나만 남아도 대신 고르지 않는다 */
  isManualZone: boolean
  floors: FoundHeight[]
  heights: FoundHeight[]
  registeredArea: number | null
  referenceDate: string
}

const NEW_METRIC: MetricDraft = {condition: null, evidence: NO_EVIDENCE}
const NEW_HEIGHT: HeightDraft = {value: null, evidence: NO_EVIDENCE}

export const newDraft = (
  buildingUse: string,
  siteArea: number | null,
): LimitDraft => ({
  zone: null,
  buildingUse,
  siteArea,
  coverage: NEW_METRIC,
  far: NEW_METRIC,
  floors: NEW_HEIGHT,
  height: NEW_HEIGHT,
})

/** 용도지역을 바꾸면 이전 지역에서 고르거나 고친 상한을 버린다. */
export const withZone = (draft: LimitDraft, zone: string): LimitDraft => ({
  ...draft,
  zone,
  coverage: NEW_METRIC,
  far: NEW_METRIC,
})

export const selectedZone = (
  {zone}: LimitDraft,
  {zones, isManualZone}: LimitContext,
): FoundZone | null =>
  zones.find((item) => item.zone === zone) ??
  (zones.length === 1 && !isManualZone ? zones[0]! : null)

/** 지금 고른 지역과 조건에서 찾은 상한 */
export const foundLimit = (
  metric: FoundMetric | undefined,
  {condition}: MetricDraft,
): FoundLimit | null =>
  metric?.limit ??
  metric?.options.find((option) => option.condition === condition) ??
  null

export const metricValue = (
  metric: FoundMetric | undefined,
  draft: MetricDraft,
): number | null =>
  draft.value === undefined
    ? (foundLimit(metric, draft)?.value ?? null)
    : draft.value

export const heightChoice = (
  {choice}: HeightDraft,
  found: FoundHeight[],
  zone: string | null,
): string =>
  choice !== undefined &&
  (choice === CUSTOM || choice === NONE || found.some(({id}) => id === choice))
    ? choice
    : (defaultHeight(found, zone)?.id ?? NONE)

const resolveHeight = (
  draft: HeightDraft,
  found: FoundHeight[],
  zone: string | null,
): ConfirmedLimit | null => {
  const choice = heightChoice(draft, found, zone)
  const item = found.find(({id}) => id === choice)
  if (item) return {value: item.value, origin: '참고', source: item.source}
  return choice === CUSTOM && draft.value
    ? confirmLimit(draft.value, null, draft.evidence)
    : null
}

export type DraftErrors = Partial<
  Record<'zone' | 'siteArea' | 'coverage' | 'far' | 'floors' | 'height', string>
>

const customError = (
  draft: HeightDraft,
  found: FoundHeight[],
  zone: string | null,
): string | null =>
  heightChoice(draft, found, zone) === CUSTOM && !(Number(draft.value) > 0)
    ? '0보다 큰 값을 입력하거나 비워 두기를 고르세요.'
    : null

export const draftErrors = (
  draft: LimitDraft,
  context: LimitContext,
): DraftErrors => {
  const {zones, registeredArea, floors, heights} = context
  const zone = selectedZone(draft, context)
  const metricError = (metric: '건폐율' | '용적률', value: MetricDraft) => {
    const found = zone?.metrics[metric]
    const current = metricValue(found, value)
    if (current === null && found?.options.length && !value.condition) {
      return '적용할 조건을 고르거나 상한을 직접 입력하세요.'
    }
    // 용도지역을 고르면 채워지므로 지역을 고르라는 안내만 한다.
    if (current === null && zones.length > 0 && !zone) return null
    if (current === null || current <= 0) return `${metric} 상한을 입력하세요.`
    return metric === '건폐율' && current > 100
      ? '건폐율은 100%를 넘을 수 없습니다.'
      : null
  }
  const entries: Array<[keyof DraftErrors, string | null]> = [
    ['zone', zones.length > 0 && !zone ? '적용할 용도지역을 고르세요.' : null],
    [
      'siteArea',
      (draft.siteArea ?? registeredArea ?? 0) > 0
        ? null
        : '대지면적을 입력하세요.',
    ],
    ['coverage', metricError('건폐율', draft.coverage)],
    ['far', metricError('용적률', draft.far)],
    ['floors', customError(draft.floors, floors, zone?.zone ?? null)],
    ['height', customError(draft.height, heights, zone?.zone ?? null)],
  ]
  return Object.fromEntries(entries.filter(([, message]) => message !== null))
}

/** 빠진 값이 있으면 null */
export const confirmDraft = (
  draft: LimitDraft,
  context: LimitContext,
): ConfirmedLimits | null => {
  if (Object.keys(draftErrors(draft, context)).length > 0) return null
  const {registeredArea, floors, heights, referenceDate} = context
  const zone = selectedZone(draft, context)
  const confirm = (metric: '건폐율' | '용적률', value: MetricDraft) =>
    confirmLimit(
      metricValue(zone?.metrics[metric], value)!,
      foundLimit(zone?.metrics[metric], value),
      value.evidence,
    )
  const siteArea = draft.siteArea ?? registeredArea!
  return {
    zone: zone?.zone ?? null,
    buildingUse: draft.buildingUse,
    siteArea,
    isRegisterArea: siteArea === registeredArea,
    coverage: confirm('건폐율', draft.coverage),
    far: confirm('용적률', draft.far),
    floors: resolveHeight(draft.floors, floors, zone?.zone ?? null),
    height: resolveHeight(draft.height, heights, zone?.zone ?? null),
    referenceDate,
  }
}
