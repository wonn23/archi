import type {
  RegulationLimitBasis,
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
  /** 근거 규칙 중 실무자 승인(승인) 전인 것이 있는지 */
  unapproved: boolean
  /** 근거 조문이 개정돼 기존 수치를 다시 확인해야 하는지 */
  isRevised: boolean
  /** 근거 법령·조례가 기준일에 폐지됐는지 */
  isAbolished: boolean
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

const toRow = (
  result: RegulationMetricLimit,
  zone: RegulationZoneLimit,
): ReviewRow => {
  const {metric, limitPercent, maxAreaSqm, status} = result
  const {zoningDistrictName, basis, reasons} = zone
  // 지역 기준이 있어도 대지 전체에 적용할 수 없으면 참고값으로만 보여 준다.
  const isReferenceOnly = zone.isReferenceOnly || limitPercent === null
  return {
    key: `${metric}-${zoningDistrictName}`,
    metric,
    zoningDistrictName,
    limitPercent: limitPercent ?? zone.limitPercent,
    maxAreaSqm: isReferenceOnly ? null : maxAreaSqm,
    law: METRIC[metric].law,
    decree: basis.filter((item) => item.authorityLevel === '시행령'),
    ordinance: basis.filter((item) => item.authorityLevel === '조례'),
    status: zone.status === 'CONFIRMED' ? status : zone.status,
    isReferenceOnly: isReferenceOnly && zone.limitPercent !== null,
    unapproved: basis.some((item) => item.verificationStatus !== '승인'),
    isRevised: basis.some(({revision}) =>
      ['변경됨', '삭제됨'].includes(revision.result),
    ),
    isAbolished: basis.some(({revision}) => revision.result === '폐지됨'),
    reasons,
  }
}

export const toReviewRows = ({metrics}: RegulationLimits): ReviewRow[] =>
  metrics.flatMap((result) => result.zones.map((zone) => toRow(result, zone)))

/** 설계 개요의 지역지구. 지표마다 같은 용도지역 목록이므로 첫 지표에서 가져온다. */
export const zoneNames = (data: RegulationLimits): string[] =>
  data.metrics[0]?.zones.map((zone) => zone.zoningDistrictName) ?? []
