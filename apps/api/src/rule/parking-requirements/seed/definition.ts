/** 별표 하나(시행령 별표 1이나 지자체 조례의 부설주차장 설치기준)를 규칙 행으로 바꾼다. */
import type {RegulationAuthorityLevel} from '@archi/types'
import type {
  ParkingFormula,
  ParkingRegion,
  ParkingRuleData,
  ReviewCondition,
} from '@/rule/parking-requirements/utils/rules'

export interface ParkingStandardItem {
  /** 별표의 호(예: '제2호'). 한 호를 나누면 '제2호-2', 비고면 '비고 제1호' */
  key: string
  /** 별표 대신 다른 조문·별표가 근거일 때만 적는다(예: '제17조제2항, 영 별표 1') */
  article?: string
  /** 조례가 구역별로 기준을 나눌 때만 적는다. 없으면 '전체' */
  region?: ParkingRegion
  uses: string[]
  excludedUses?: string[]
  formula: ParkingFormula
  facilityText: string
  criteriaText: string
}

export interface ParkingStandardDefinition {
  authorityLevel: RegulationAuthorityLevel
  /** 브이월드 법정동명의 앞부분과 같게 쓴다(예: '경상북도 김천시', '부산광역시'). 시행령은 '전국' */
  jurisdiction: string
  title: string
  /** 법제처 일련번호(MST) */
  serialNo: string
  promulgationNo: string
  effectiveFrom: string
  /** 다음 개정본이 시행되기 전날. 미래에 시행될 개정본이 있을 때만 적는다. */
  effectiveTo?: string
  sourceUrl: string
  /** 위임 조문과 별표(예: '제17조제1항, 별표 6') */
  article: string
  /** 조례가 설치대상으로 정한 관리지역 */
  managementZones: string[]
  reviewConditions: ReviewCondition[]
  items: ParkingStandardItem[]
}

/** DB의 parking_requirement_rule 한 행(id·검증 상태·기록 시각 제외) */
export type ParkingRequirementRuleSeed = Omit<
  ParkingRuleData,
  'id' | 'verificationStatus'
> & {itemKey: string; serialNo: string; promulgationNo: string}

export const defineParkingStandard = (definition: ParkingStandardDefinition) =>
  definition

export const toRuleSeeds = (
  definition: ParkingStandardDefinition,
): ParkingRequirementRuleSeed[] => {
  const {title, article, items, effectiveTo, ...common} = definition
  return items.map(
    ({key, region, excludedUses, article: itemArticle, ...item}) => ({
      ...common,
      ...item,
      itemKey: key,
      region: region ?? '전체',
      excludedUses: excludedUses ?? [],
      effectiveTo: effectiveTo ?? null,
      sourceTitle: title,
      // '제2호-2'의 꼬리 번호는 행을 나눈 표시일 뿐이라 조문에는 쓰지 않는다.
      sourceArticle: `${itemArticle ?? article} ${key.replace(/-\d+$/, '')}`,
    }),
  )
}
