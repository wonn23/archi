import type {RegulationAuthorityLevel} from '@archi/types'
import type {CurrentRule} from '@/rule/rule-query.service'
import {
  conditionValue,
  toRuleSource,
  toSourceArticle,
} from '@/rule/utils/rule-source'
import type {
  ParkingFormula,
  ParkingRegion,
  ParkingRuleData,
  ReviewCondition,
} from './rules'

interface ParkingResult {
  formula: ParkingFormula
  reviewConditions: ReviewCondition[]
  managementZones: string[]
}

const ITEM_LETTER = /^[가-하]\.\s*/

/** 별표의 시설물 칸과 설치기준 칸을 줄을 바꿔 이어 저장했다. 시설물이 가·나·다목이면 그 목들까지가 시설물 칸이다. */
export const splitParkingQuote = (
  quote: string,
): {facilityText: string; criteriaText: string} => {
  const lines = quote.split('\n')
  const firstOther = lines.findIndex(
    (line, index) => index > 0 && !ITEM_LETTER.test(line),
  )
  const isLettered = ITEM_LETTER.test(lines[0]!) && firstOther > 0
  const size = isLettered ? firstOther : 1
  return {
    facilityText: lines.slice(0, size).join('\n'),
    criteriaText: lines.slice(size).join('\n'),
  }
}

/** 새 법규 DB의 부설주차장 규칙을 산출 함수의 입력으로 바꾼다. address가 null이면 조례 이름에서 지자체를 읽는다. */
export const toParkingRule = (
  current: CurrentRule,
  address: string | null,
): ParkingRuleData => {
  const {rule, path} = current
  const {id, itemKey, conditions, quote} = rule
  const {all} = conditions
  const {authorityLevel, ...source} = toRuleSource(current, address)
  const {formula, reviewConditions, managementZones} =
    rule.result as unknown as ParkingResult
  return {
    ...source,
    id,
    // 부설주차장의 전국 규칙은 모두 시행령이다
    authorityLevel: authorityLevel as RegulationAuthorityLevel,
    region: conditionValue<ParkingRegion>(all, '구역') ?? '전체',
    uses: conditionValue<string[]>(all, '용도', 'in') ?? [],
    excludedUses: conditionValue<string[]>(all, '용도', 'notIn') ?? [],
    formula,
    reviewConditions,
    managementZones,
    sourceArticle: toSourceArticle(path, itemKey),
    ...splitParkingQuote(quote),
  }
}
