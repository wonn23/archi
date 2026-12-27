import type {BuildingOrdinanceClauseSeed} from '@/regulation-limits/seed/building-ordinances/clause'

// 종류·지역·시행일이 같은 규칙끼리 구분하는 값(rule.itemKey)을 만든다.
// 공지와 공개공지는 별표 위치(itemKey)를 그대로 쓴다

/** 예: "건폐율|제1종일반주거지역" */
export const limitItemKey = (rule: {
  metric: string
  zoningDistrict: string
}) => {
  const {metric, zoningDistrict} = rule
  return `${metric}|${zoningDistrict}`
}

/** 예: "제2호|동지역" */
export const parkingItemKey = (rule: {itemKey: string; region: string}) => {
  const {itemKey, region} = rule
  return `${itemKey}|${region}`
}

/** 예: "1939689|제36조제1항|정북일조이격|한도". 한 지역에 조례가 둘(건축, 계획)이라 일련번호도 넣는다 */
export const clauseItemKey = (
  clause: Pick<
    BuildingOrdinanceClauseSeed,
    'serialNo' | 'article' | 'metric' | 'kind'
  >,
) => {
  const {serialNo, article, metric, kind} = clause
  return [serialNo, article, metric, kind].join('|')
}
