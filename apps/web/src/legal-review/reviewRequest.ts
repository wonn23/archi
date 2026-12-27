import {conditionsOf} from './conditions'
import type {LegalReviewRequest, LegalReviewResponse} from '@archi/types'

export type ReviewDraft = Partial<
  Omit<
    LegalReviewRequest,
    | 'action'
    | 'previousRunId'
    | 'zones'
    | 'uses'
    | 'address'
    | 'parcel'
    | 'zoneAreasM2'
  >
> & {zones?: string; uses?: string}

export const parts = (value?: string) => [
  ...new Set(
    value
      ?.split(',')
      .map((part) => part.trim())
      .filter(Boolean),
  ),
]
const names = (value?: string) => (parts(value).length ? parts(value) : null)

export const toReviewRequest = (
  draft: ReviewDraft,
  previousRunId?: string,
): LegalReviewRequest => {
  const {
    asOf,
    jurisdiction,
    zones,
    uses,
    eventDate,
    siteM2,
    buildingM2,
    grossM2,
    farAreaM2,
    sharedM2,
    districtPlan,
    notice,
    size,
    nodeBudget,
    changeReason,
  } = draft
  return {
    ...conditionsOf(draft),
    action: '신축',
    asOf: asOf || null,
    jurisdiction: jurisdiction?.trim() || null,
    zones: names(zones),
    uses: names(uses),
    eventDate: eventDate || null,
    siteM2: siteM2 ?? null,
    buildingM2: buildingM2 ?? null,
    grossM2: grossM2 ?? null,
    farAreaM2: farAreaM2 ?? null,
    sharedM2: sharedM2 ?? null,
    districtPlan: districtPlan?.trim() || null,
    notice: notice?.trim() || null,
    size: size?.trim() || null,
    parcel: null,
    ...(nodeBudget != null && {nodeBudget}),
    ...(previousRunId && {
      previousRunId,
      changeReason: changeReason?.trim() || '입력 조건 재검토',
    }),
  }
}

export const registeredCount = ({items}: LegalReviewResponse) =>
  new Set(
    items
      .map(({code}) => code)
      .filter((code) => /^(0[1-9]|1[0-4])$/.test(code)),
  ).size
