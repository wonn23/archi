/** 법정 한도 규칙과 기준일·지자체에 맞는 규칙 고르기. */
import type {
  ProvisionRevision,
  RegulationAuthorityLevel,
  RegulationLimitMetric,
  RegulationLimitProviso,
  RegulationRuleVerificationStatus,
} from '@archi/types'

/**
 * 규칙의 단서 조건. 대지가 이 조건에 해당하거나 해당 여부를 모르면 본문 수치를 확정하지 않는다.
 * - 성장관리계획구역: 토지이용계획으로 판별한다.
 * - 서울도심: 서울특별시 도시계획 조례의 서울도심 구역. 대지 정보로 판별하지 못하므로 늘 확인을 요구한다.
 * - 건축물용도: 건축물 용도에 따라 수치가 달라지는 단서. 설계안 전이므로 늘 확인을 요구한다.
 * - 대지면적: 대지면적에 따라 수치가 달라지는 단서. 확인한 면적 조건만 적용한다.
 * - 세종해제지역: 세종특별자치시 도시계획 조례의 해제지역(행복도시 예정지역에서 해제된 지역). 대지 정보로 판별하지 못하므로 늘 확인을 요구한다.
 */
export type RuleConditionFlag =
  '성장관리계획구역' | '서울도심' | '건축물용도' | '대지면적' | '세종해제지역'

/** 시행령 규칙의 jurisdiction. 전국에 적용된다. DB 유일 인덱스에 NULL을 쓰지 않으려고 값으로 둔다. */
export const NATIONAL_JURISDICTION = '전국'

/** 산출에 쓰는 검증 상태. 초안·폐기 규칙은 쓰지 않는다. */
export const USABLE_STATUSES: RegulationRuleVerificationStatus[] = [
  '원문대조',
  '승인',
]

/** 엔진이 받는 규칙. 수치는 10진 문자열이다(부동소수점 금지). */
export interface RegulationLimitRuleData {
  id: string
  reviewReason?: string
  blocked?: boolean
  metric: RegulationLimitMetric
  zoningDistrict: string
  authorityLevel: RegulationAuthorityLevel
  /** 조례를 정한 지자체(예: '경상북도 김천시', '서울특별시'). 시행령은 NATIONAL_JURISDICTION */
  jurisdiction: string
  maxPercent: string
  minPercent: string | null
  conditionFlag: RuleConditionFlag | null
  conditionNote: string | null
  /** 계획에 해당하는 단서가 있으면 비교를 보류한다. */
  provisos: RegulationLimitProviso[]
  sourceTitle: string
  sourceArticle: string
  sourceUrl: string
  sourceText: string
  effectiveFrom: string // YYYY-MM-DD
  effectiveTo: string | null
  verificationStatus: RegulationRuleVerificationStatus
  /** 근거 조문이 기준일에 시행 중인 버전에서도 그대로인지 */
  revision: ProvisionRevision
}

export interface RuleQuery {
  metric: RegulationLimitMetric
  zoningDistrict: string
  /** 대지의 법정동명(예: '경기도 수원시 장안구 파장동'). 모르면 null */
  address: string | null
  referenceDate: string
}

const isEffectiveOn = (rule: RegulationLimitRuleData, date: string): boolean =>
  rule.effectiveFrom <= date &&
  (rule.effectiveTo === null || date <= rule.effectiveTo)

/** 지자체가 법정동명의 앞부분과 낱말 단위로 같은지. '경기도 수원시'는 '경기도 수원시 장안구 파장동'을 관할한다. */
export const governs = (jurisdiction: string, address: string): boolean =>
  address === jurisdiction || address.startsWith(`${jurisdiction} `)

/** 법정동명에서 조례 지자체가 될 수 있는 앞부분들. DB에서 조례 규칙을 고를 때 쓴다. */
export const jurisdictionCandidates = (address: string): string[] => {
  const words = address.split(/\s+/).filter(Boolean)
  return words.map((_, index) => words.slice(0, index + 1).join(' '))
}

/**
 * 기준일에 시행 중인 사용 가능한 시행령 규칙과, 대지를 관할하는 조례 규칙.
 * 조례는 건폐율·용적률을 정하는 특별시·광역시·특별자치시·특별자치도·시·군의 것이다(법 제77조·제78조).
 * 관할이 겹치면(예: 광역시와 그 군) 더 좁은 지자체의 조례만 남긴다.
 */
export const applicableRules = (
  rules: RegulationLimitRuleData[],
  query: RuleQuery,
): RegulationLimitRuleData[] => {
  const candidates = rules.filter(
    (rule) =>
      rule.metric === query.metric &&
      rule.zoningDistrict === query.zoningDistrict &&
      // 초안을 쓸지는 DB에서 읽을 때 usableRuleStatuses가 정하므로 여기서는 폐기만 뺀다
      rule.verificationStatus !== '폐기' &&
      isEffectiveOn(rule, query.referenceDate),
  )
  const decrees = candidates.filter(
    (rule) =>
      rule.authorityLevel === '시행령' &&
      rule.jurisdiction === NATIONAL_JURISDICTION,
  )
  const ordinances = candidates.filter(
    (rule) =>
      rule.authorityLevel === '조례' &&
      query.address !== null &&
      governs(rule.jurisdiction, query.address),
  )
  const narrowest = Math.max(
    0,
    ...ordinances.map((rule) => rule.jurisdiction.length),
  )
  return [
    ...decrees,
    ...ordinances.filter((rule) => rule.jurisdiction.length === narrowest),
  ]
}

/** DECIMAL(7,3)을 문자열로 읽으면 "60.000"이 된다. 뒤의 0을 지운다. */
export const trimDecimal = (value: string): string =>
  value.includes('.') ? value.replace(/\.?0+$/, '') : value
