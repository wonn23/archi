import type {
  LandCharacteristic,
  LandUseLaw,
  LandUsePlan,
  LandUseRegulation,
} from '@archi/types'
import type {UseQueryResult} from '@tanstack/react-query'
import type {RegulationLimits, ReviewItem} from '@archi/types'
import {toParkingReviewItem} from '@/parking-requirements/parkingReviewItem'
import {limitViews, planRateText} from '@/regulation-limits/limitPresentation'
import {toReviewRows} from '@/regulation-limits/regulationReview'
import {
  type AreaErrors,
  type DesignValues,
  parkingMissing,
  openSpaceMissing,
  setbackMissing,
  regulationMissing,
} from '@/land/designValues'
import type {SiteReviews} from '@/land/useSiteReviews'

export interface LandDetail {
  characteristic: LandCharacteristic
  plans: LandUsePlan[]
  laws: LandUseLaw[]
  regulations: LandUseRegulation[]
}

/** 기존 파일의 시트명은 유지하고 화면에서도 같은 이름을 안내한다. */
export const LAND_SHEET_NAMES = {
  characteristic: '토지특성',
  plans: '토지이용계획',
  laws: '법령정보',
  regulations: '행위제한정보',
} as const satisfies Record<keyof LandDetail, string>

export interface SiteReport {
  plan: DesignValues
  registeredArea: number | null
  errors: AreaErrors
  ready: boolean
  limits: UseQueryResult<RegulationLimits>
  reviews: SiteReviews
}

export const reportBlocker = ({ready, errors, limits, reviews}: SiteReport) => {
  const invalid = Object.values(errors).find(Boolean)
  if (invalid) return '입력값을 수정하세요. ' + invalid
  const {height, buildingUse, openSpace, setback, parking} = reviews
  const busy = [limits, height, buildingUse, openSpace, setback, parking].some(
    (q) => q.isFetching || q.isPlaceholderData || q.isPaused,
  )
  if (!ready || busy)
    return '현재 계획의 검토 결과를 기다리고 있습니다. 연결 상태를 확인하세요.'
  return null
}

export interface ReportItem {
  title: string
  item?: ReviewItem
  failed: boolean
  missing: string[]
}
export const prepareReport = (report: SiteReport) => {
  const blocker = reportBlocker(report)
  if (blocker) throw new Error(blocker)
  const {plan, registeredArea, reviews, limits} = report
  const {height, buildingUse, openSpace, setback, parking} = reviews
  const data = limits.isSuccess ? limits.data : undefined
  const mixed = data?.mixedZoning

  const items: ReportItem[] = [
    {
      title: '건물 용도',
      item: buildingUse.data,
      failed: buildingUse.isError,
      missing: regulationMissing(plan),
    },
    {
      title: '공개공지',
      item: openSpace.data,
      failed: openSpace.isError,
      missing: openSpaceMissing(plan),
    },
    {
      title: '대지 안의 공지',
      item: setback.data,
      failed: setback.isError,
      missing: setbackMissing(plan),
    },
    {
      title: '부설주차장',
      item: parking.isSuccess ? toParkingReviewItem(parking.data) : undefined,
      failed: parking.isError,
      missing: parkingMissing(plan),
    },
  ]
  const rows = data ? toReviewRows(data) : []
  const metrics = limitViews(
    data,
    {},
    limits.isError ? '조회 실패' : '확인 필요',
  ).map((view) => {
    const {title, weightedRate, zoneRates, headline} = view
    const weighted = weightedRate !== undefined
    const limit = weighted
      ? '가중평균 상한 (참고) · ' +
        (weightedRate == null ? '확인 필요' : weightedRate + '%')
      : headline
    const planRate = planRateText(view)
    const summary = zoneRates
      ? zoneRates
          .map(
            ({name, rate}) =>
              name + ' · ' + (rate == null ? '확인 필요' : rate + '%'),
          )
          .join('\n')
      : limit
    const sources = rows.filter((row) => row.metric === title)
    const draft = data?.usesDraftRules || sources.some((r) => r.draft)
    const verification = draft
      ? '원문 확인 전'
      : sources.some((r) => r.unapproved)
        ? '실무자 승인 전'
        : ''
    return {
      ...view,
      weighted,
      limit,
      planRateText: planRate,
      summary,
      sources,
      verification,
    }
  })
  return {plan, registeredArea, data, mixed, items, metrics, height}
}
export type PreparedReport = ReturnType<typeof prepareReport>
