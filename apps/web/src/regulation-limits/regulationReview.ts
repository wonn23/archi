import type {
  RegulationLimitBasis,
  RegulationReferenceKind,
  RegulationCandidate,
  RegulationLimitMetric,
  RegulationLimits,
  RegulationLimitStatus,
  RegulationMetricLimit,
  RegulationZoneLimit,
} from '@archi/types'

/** 지표의 근거 법률 */
export interface ReviewArticle {
  title: string
  article: string
  url: string
}

/** 동일한 용도지역 안에서 두 지표를 나란히 대조하기 위한 자료 */
export interface ReviewRow {
  key: string
  metric: RegulationLimitMetric
  zoningDistrictName: string
  limitPercent: string | null
  maxAreaSqm: string | null
  law: ReviewArticle
  decree: RegulationLimitBasis[]
  ordinance: RegulationLimitBasis[]
  status: RegulationLimitStatus
  isReferenceOnly: boolean
  referenceKind: RegulationReferenceKind | null
  candidates: RegulationCandidate[]
  /** 근거 규칙 중 실무자 승인(승인) 전인 것이 있는지 */
  unapproved: boolean
  /** 근거 규칙 중 사람이 원문과 대조하기 전(초안)인 것이 있는지 */
  draft: boolean
  reasons: string[]
}

const LAW_TITLE = '국토의 계획 및 이용에 관한 법률'

const lawUrl = (article: number) =>
  `https://www.law.go.kr/법령/${encodeURIComponent(LAW_TITLE)}/제${article}조`

export const METRIC: Record<
  RegulationLimitMetric,
  {area: string; law: ReviewArticle}
> = {
  건폐율: {
    area: '건축면적 상한',
    law: {title: LAW_TITLE, article: '제77조', url: lawUrl(77)},
  },
  용적률: {
    area: '용적률 산정용 연면적 상한',
    law: {title: LAW_TITLE, article: '제78조', url: lawUrl(78)},
  },
}

const referenceKindFor = ({
  basis,
  referenceKind,
  candidates,
}: RegulationZoneLimit): RegulationReferenceKind | null => {
  if (basis.some(({revision}) => revision.result === '폐지됨')) return '폐지전'
  if (
    basis.some(({revision}) => ['변경됨', '삭제됨'].includes(revision.result))
  )
    return '개정전'
  if (basis.some(({revision}) => revision.result === '연결안됨'))
    return '개정미검증'
  if (referenceKind) return referenceKind
  if (candidates?.length) return '조건별'
  if (
    basis.length &&
    basis.every(({authorityLevel}) => authorityLevel === '시행령')
  )
    return '시행령위임범위'
  return null
}

const toRow = (
  result: RegulationMetricLimit,
  zone: RegulationZoneLimit,
  mixed: boolean,
): ReviewRow => {
  const {metric, limitPercent, maxAreaSqm, status} = result
  const {zoningDistrictName, basis, reasons} = zone
  // 지역 기준이 있어도 대지 전체에 적용할 수 없으면 참고값으로만 보여 준다.
  const referenceKind = referenceKindFor(zone)
  const held =
    result.comparison?.status === '직접판단' ||
    result.comparison?.status === '확인필요'
  const isReferenceOnly =
    mixed ||
    held ||
    zone.isReferenceOnly ||
    zone.status !== 'CONFIRMED' ||
    status !== 'CONFIRMED' ||
    !!referenceKind ||
    limitPercent === null
  return {
    key: `${metric}-${zoningDistrictName}`,
    metric,
    zoningDistrictName,
    limitPercent: isReferenceOnly ? zone.limitPercent : limitPercent,
    referenceKind,
    candidates: zone.candidates ?? [],
    maxAreaSqm: isReferenceOnly ? null : maxAreaSqm,
    law: METRIC[metric].law,
    decree: basis.filter((item) => item.authorityLevel === '시행령'),
    ordinance: basis.filter((item) => item.authorityLevel === '조례'),
    status: zone.status === 'CONFIRMED' ? status : zone.status,
    isReferenceOnly,
    unapproved: basis.some((item) => item.verificationStatus !== '승인'),
    draft: basis.some((item) => item.verificationStatus === '초안'),
    reasons,
  }
}

export const zoneNames = ({
  metrics,
  mixedZoning,
}: RegulationLimits): string[] => [
  ...new Set([
    ...metrics.flatMap(({zones}) =>
      zones.map(({zoningDistrictName}) => zoningDistrictName),
    ),
    ...(mixedZoning?.parts.map(({zoningDistrictName}) => zoningDistrictName) ??
      []),
  ]),
]

export const isMixedSite = (data: RegulationLimits) =>
  !!data.mixedZoning || !!data.mixedBasis?.length || zoneNames(data).length > 1

/** 구 응답의 전체 한도는 복수 지역에서 사용하지 않는다. 도형에만 있는 지역도 보존한다. */
export const toReviewRows = (data: RegulationLimits): ReviewRow[] => {
  const {metrics, mixedZoning} = data
  const mixed = isMixedSite(data)
  return metrics.flatMap((result) => {
    const rows = result.zones.map((zone) => toRow(result, zone, mixed))
    for (const {zoningDistrictName, limits} of mixedZoning?.parts ?? []) {
      if (rows.some((row) => row.zoningDistrictName === zoningDistrictName))
        continue
      const part = limits.find(({metric}) => metric === result.metric)
      rows.push(
        toRow(
          result,
          {
            zoningDistrictName,
            status: 'NEEDS_REVIEW',
            limitPercent: part?.limitPercent ?? null,
            isReferenceOnly: true,
            basis: [],
            reasons: [],
          },
          true,
        ),
      )
    }
    return rows
  })
}
