import type {
  MixedPlanResult,
  RegulationComparison,
  RegulationLimitMetric,
  RegulationLimits,
  RegulationMetricLimit,
} from '@archi/types'
import type {AreaErrors} from '@/land/designValues'
import {roundNumber} from '@/lib/roundNumber'
import {limitStatus, type ReviewStatus} from '@/review/reviewStatus'
import type {LimitResult} from './regulationLimits.queries'
import {isMixedSite, type ReviewRow, toReviewRows} from './regulationReview'

export const registerNotice = '토지대장 기준 · 법정 제외 면적 미반영'

export const siteAreaText = (
  data?: LimitResult,
  characteristic?: string | null,
) => {
  if (data?.pending?.siteArea) return '면적 확인 중'
  if (data?.siteAreaSqm != null) {
    const source =
      data.siteAreaSource === '토지대장'
        ? registerNotice
        : (data.siteAreaSource ?? '출처 확인 필요')
    return `${roundNumber(data.siteAreaSqm, 4)}㎡ (${source})`
  }
  return characteristic && Number(characteristic) > 0
    ? `${roundNumber(characteristic, 4)}㎡ (토지특성 참고 · 계산 미사용)`
    : '면적 확인 필요'
}

/** 산식 표시에만 반올림을 쓴다. 작은 차이도 0으로 읽히지 않게 한다. */
export const measured = (value: string, unit: string, digits = 2) => {
  const number = Number(value)
  if (number !== 0 && Math.abs(number) < 10 ** -digits) {
    return `${number.toLocaleString('ko-KR', {maximumSignificantDigits: 2})}${unit}`
  }
  return `${roundNumber(value, digits)}${unit}`
}

// 60.00001%처럼 일반 상한과 같은 값으로 반올림되는 비율은 자릿수를 늘린다.
export const planRateText = ({planRate, rate}: LimitView) => {
  if (planRate == null) return ''
  if (
    rate != null &&
    Number(rate) !== Number(planRate) &&
    roundNumber(planRate) === roundNumber(rate)
  ) {
    return measured(planRate, '%', 14)
  }
  return measured(planRate, '%')
}

const difference = ({
  status,
  marginSqm,
  marginPercentPoint,
}: RegulationComparison) => {
  if (marginSqm == null || marginPercentPoint == null) return null
  if (Number(marginSqm) === 0 && Number(marginPercentPoint) === 0)
    return '상한과 동일'
  const area = measured(marginSqm.replace(/^-/, ''), '㎡')
  const points = measured(marginPercentPoint.replace(/^-/, ''), '%p')
  return `${area} · ${points} ${status === '기준초과' ? '초과' : '여유'}`
}

export const referenceText = ({
  referenceKind,
  limitPercent,
  candidates,
}: ReviewRow) => {
  if (candidates.length) {
    return (
      candidates
        .map(({condition, limitPercent}) => `${condition} ${limitPercent}%`)
        .join(' / ') + ' · 참고'
    )
  }
  const value = limitPercent == null ? '' : `${limitPercent}% · `
  switch (referenceKind) {
    case '시행령위임범위':
      return `시행령 위임 범위 ${limitPercent == null ? '' : limitPercent + '% 이하 '}· 참고`
    case '개정미검증':
      return value + '현행 기준 확인 필요(참고)'
    case '개정전':
      return value + '개정 전 참고'
    case '폐지전':
      return value + '폐지 전 참고'
    case '근거충돌':
      return '근거 충돌 · 확인 필요'
    default:
      return limitPercent == null ? '한도 확인 필요' : value + '일반 상한 참고'
  }
}

const statusFor = (
  metric: RegulationMetricLimit,
  rows: ReviewRow[],
  mixed: boolean,
  data: RegulationLimits,
): ReviewStatus => {
  const {comparison, limitPercent, status} = metric
  // 구 응답은 비교를 추론하지 않는다. 개정 미검증 등은 변경 내역이 비어도 보류한다.
  if (
    comparison?.status === '확인필요' ||
    rows.some(
      ({referenceKind}) =>
        referenceKind && !['조건별', '일반상한'].includes(referenceKind),
    )
  )
    return '확인 필요'
  if (mixed) {
    if (
      !data.mixedZoning?.parts.length ||
      (!comparison && !data.mixedZoning.smallestPart)
    )
      return '확인 필요'
    return '직접 판단'
  }
  if (comparison?.status === '직접판단') return '직접 판단'
  if (rows.some(({candidates}) => candidates.length)) return '직접 판단'
  if (
    limitPercent == null ||
    rows.some(({isReferenceOnly}) => isReferenceOnly) ||
    status !== 'CONFIRMED'
  )
    return '확인 필요'
  if (data.siteAreaSqm == null) return '입력 필요'
  return comparison ? limitStatus[comparison.status] : '한도 산출'
}

export const mixedDifference = (value: string | null) => {
  if (value == null) return null
  if (Number(value) === 0) return '상한과 동일'
  return `${measured(value.replace(/^-/, ''), '㎡')} ${value.startsWith('-') ? '초과' : '여유'}`
}
export interface LimitView {
  review?: MixedPlanResult
  title: RegulationLimitMetric
  status: ReviewStatus
  headline: string
  rate: string | null
  maximum: string | null
  weightedRate?: string | null
  weightedMaximum?: string | null
  zoneRates?: {name: string; rate: string | null; maximum: string | null}[]
  planArea: string | null
  planRate: string | null
  margin: string | null
  reasons: string[]
}

/** 요약·추가 확인·상세가 같은 지표별 결과를 사용한다. */
export const limitViews = (
  data?: LimitResult,
  errors: AreaErrors = {},
  waiting: ReviewStatus = '확인 필요',
): LimitView[] => {
  const mixed = !!data && isMixedSite(data)
  const rows = data ? toReviewRows(data) : []
  return (['건폐율', '용적률'] as const).map((title): LimitView => {
    const metric = data?.metrics.find((item) => item.metric === title)
    const issue =
      errors.siteArea ??
      (title === '건폐율' ? errors.buildingArea : errors.floorAreaForFar)
    if (!metric || !data || errors.siteArea || data.pending?.siteArea) {
      return {
        title,
        status:
          issue && waiting !== '조회 실패'
            ? '입력 필요'
            : data?.pending?.siteArea
              ? '조회 중'
              : waiting,
        headline: '—',
        rate: null,
        maximum: null,
        planArea: null,
        planRate: null,
        margin: null,
        reasons: issue ? [issue] : [],
      }
    }
    const zones = rows.filter((row) => row.metric === title)
    const {comparison, limitPercent, maxAreaSqm} = metric
    const state = statusFor(metric, zones, mixed, data)
    const held = state === '확인 필요' || state === '직접 판단'
    const areaLimit = data.mixedZoning?.areaLimits?.find(
      (limit) => limit.metric === title,
    )
    const review =
      mixed && !data.pending?.metrics.includes(title) && !issue
        ? areaLimit?.review
        : undefined
    const status: ReviewStatus = review
      ? (
          {
            적합: '적합',
            부적합: '부적합',
            확인필요: '확인 필요',
            입력필요: '입력 필요',
          } as const
        )[review.status]
      : (mixed || !held) && issue
        ? '입력 필요'
        : data.pending?.metrics.includes(title)
          ? '조회 중'
          : state
    const rate = held ? null : limitPercent
    const maximum = !held && data.siteAreaSqm != null ? maxAreaSqm : null
    const {averageLimits, parts} = data.mixedZoning ?? {}
    const weighted = mixed && !!averageLimits?.length
    const zoneRates =
      mixed && !weighted && parts?.length
        ? parts.map(({zoningDistrictName, limits}) => ({
            name: zoningDistrictName,
            maximum:
              areaLimit?.parts.find(
                (part) => part.zoningDistrictName === zoningDistrictName,
              )?.maxAreaSqm ?? null,
            rate:
              limits.find(({metric}) => metric === title)?.limitPercent ?? null,
          }))
        : undefined
    const planArea = review
      ? review.planSqm
      : issue
        ? null
        : (comparison?.planAreaSqm ?? null)
    const planRate =
      !review?.rows.length && planArea != null && data.siteAreaSqm != null
        ? (comparison?.planPercent ?? null)
        : null
    const compared =
      status === '일반 상한 기준 초과' || status === '일반 상한 기준 충족'
    const margin = review
      ? mixedDifference(review.marginSqm)
      : compared && comparison
        ? difference(comparison)
        : null
    const headline = mixed
      ? '지역별 일반 상한 · 참고'
      : rate != null
        ? `${rate}%`
        : zones[0]
          ? referenceText(zones[0])
          : '한도 확인 필요'
    const reasons = [
      ...new Set([
        ...(issue ? [issue] : []),
        ...(comparison?.reasons ?? []),
        ...zones.flatMap(({reasons}) => reasons),
      ]),
    ]
    return {
      title,
      status,
      headline,
      rate,
      maximum,
      review,
      weightedMaximum: weighted ? areaLimit?.totalSqm : undefined,
      weightedRate: weighted
        ? (averageLimits.find((item) => item.metric === title)?.limitPercent ??
          null)
        : undefined,
      zoneRates,
      planArea,
      planRate,
      margin,
      reasons,
    }
  })
}
