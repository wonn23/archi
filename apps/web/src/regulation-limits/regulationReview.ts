import type {
  RegulationLimitBasis,
  RegulationLimitMetric,
  RegulationLimits,
  RegulationLimitStatus,
  RegulationMetricLimit,
  RegulationZoneLimit,
} from '@archi/types'

/** 법규검토서 표에서 법 열에 넣는 조문 하나. */
export interface ReviewArticle {
  title: string
  article: string
  url: string
}

/** 법규검토서 표의 한 행. 지표(건폐율·용적률) × 용도지역 하나다. */
export interface ReviewRow {
  key: string
  metric: RegulationLimitMetric
  /** 항목 열. 예: '제2종일반주거지역에서의 건폐율' */
  item: string
  law: ReviewArticle
  decree: RegulationLimitBasis[]
  ordinance: RegulationLimitBasis[]
  /** 내용 열의 요약. 예: '제2종일반주거지역 : 60% 이하'. 수치는 api 문자열을 그대로 쓴다. */
  summary: string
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
  {label: string; area: string; law: ReviewArticle}
> = {
  건폐율: {
    label: '건폐율',
    area: '건축면적 상한',
    law: {title: LAW_TITLE, article: '제77조', url: lawUrl(77)},
  },
  용적률: {
    label: '용적률',
    area: '연면적 상한(용적률 산정용)',
    law: {title: LAW_TITLE, article: '제78조', url: lawUrl(78)},
  },
}

const zonePercent = (zone: RegulationZoneLimit): string =>
  zone.limitPercent === null
    ? '산출 못 함'
    : `${zone.limitPercent}% 이하${zone.isReferenceOnly ? '(참고)' : ''}`

const toRow = (
  metric: RegulationLimitMetric,
  zone: RegulationZoneLimit,
): ReviewRow => {
  const {zoningDistrictName, basis, status, isReferenceOnly, reasons} = zone
  return {
    key: `${metric}-${zoningDistrictName}`,
    metric,
    item: `${zoningDistrictName}에서의 ${METRIC[metric].label}`,
    law: METRIC[metric].law,
    decree: basis.filter((item) => item.authorityLevel === '시행령'),
    ordinance: basis.filter((item) => item.authorityLevel === '조례'),
    summary: `${zoningDistrictName} : ${zonePercent(zone)}`,
    status,
    isReferenceOnly,
    unapproved: basis.some((item) => item.verificationStatus !== '승인'),
    isRevised: basis.some(({revision}) =>
      ['변경됨', '삭제됨'].includes(revision.result),
    ),
    isAbolished: basis.some(({revision}) => revision.result === '폐지됨'),
    reasons,
  }
}

/** 법규검토서 표의 행. 용도지역이 여럿이면 고르지 않고 지표마다 용도지역 수만큼 행을 만든다. */
export const toReviewRows = (data: RegulationLimits): ReviewRow[] =>
  data.metrics.flatMap(({metric, zones}) =>
    zones.map((zone) => toRow(metric, zone)),
  )

/** 설계 개요의 법정 한도. 대지 전체 한도가 확정이면 'N% 이하', 아니면 용도지역별 값을 나열한다. */
export const metricLimitText = (metric: RegulationMetricLimit): string => {
  const {limitPercent, zones} = metric
  if (limitPercent !== null) return `${limitPercent}% 이하`
  if (zones.length === 0) return '산출 못 함'
  return zones
    .map((zone) => `${zone.zoningDistrictName} ${zonePercent(zone)}`)
    .join(', ')
}

/** 설계 개요의 지역지구. 지표마다 같은 용도지역 목록이므로 첫 지표에서 가져온다. */
export const zoneNames = (data: RegulationLimits): string[] =>
  data.metrics[0]?.zones.map((zone) => zone.zoningDistrictName) ?? []
