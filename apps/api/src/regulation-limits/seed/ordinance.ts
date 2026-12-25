/** 지자체 도시·군계획조례의 건폐율·용적률 조문을 규칙 시드로 바꾼다. 조례 하나 = ordinances/ 파일 하나. */
import type {
  RegulationLimitMetric,
  RegulationLimitProvisoKind,
} from '@archi/types'
import type {RuleConditionFlag} from '@/regulation-limits/utils/rules'
import type {RegulationLimitRuleSeed} from './seed-types'

export interface OrdinanceDefinition {
  /** 건폐율·용적률을 정하는 지자체. 브이월드 법정동명의 앞부분과 같게 쓴다(예: '경상북도 김천시', '서울특별시'). */
  jurisdiction: string
  /** 조례명 */
  title: string
  /** 자치법규일련번호. 원문 주소를 만든다. */
  officialId: string
  /** 공포번호 */
  promulgationNo: string
  /** 대조한 시행본의 시행일(YYYY-MM-DD) */
  effectiveFrom: string
  /** 다음 개정본이 시행되기 전날(YYYY-MM-DD). 미래에 시행될 개정본이 이미 있으면 이전 본에만 적는다. */
  effectiveTo?: string
  /** 건폐율 조문(예: '제59조'). 각 호는 '제59조제4호'가 된다. */
  coverageArticle: string
  /** 별표 제1호 표의 연번으로 인용하는 경우 */
  tableRows?: boolean
  /** 용적률 조문(예: '제64조제1항') */
  floorAreaArticle: string
  /** [호, 용도지역, 건폐율(%), 건폐율 원문, 용적률(%), 용적률 원문]. 조례에 없는 용도지역은 넣지 않는다. */
  items: Array<[number, string, string, string, string, string]>
  /** items의 호 번호와 원문의 호 번호가 다른 항목. 원문에서 건폐율과 용적률의 호 순서가 다를 때 적는다. */
  articleNos?: Array<{
    zone: string
    metric: RegulationLimitMetric
    no: number
  }>
  /** 단서 조건이 붙은 호 */
  conditions?: Array<{
    zone: string
    metric: RegulationLimitMetric
    flag: RuleConditionFlag
    note: string
  }>
  /** 안내로만 보여 주는 단서. 조건에 해당하면 한도가 높아지거나 다른 계획으로 정하는 호에 적는다. 이 한도를 적용하지 않는 단서는 kind를 적용제외로 적는다. 한도가 낮아지는 단서는 적지 않는다. */
  provisos?: Array<{
    zone: string
    metric: RegulationLimitMetric
    /** 적지 않으면 한도변경 */
    kind?: RegulationLimitProvisoKind
    condition: string
    /** 조건에 해당할 때의 상한(%). 원문에 수치가 없으면 null */
    maxPercent: string | null
    /** 단서 원문 */
    text: string
  }>
}

export const defineOrdinance = (definition: OrdinanceDefinition) => definition

export const ordinanceRules = (
  ordinance: OrdinanceDefinition,
): RegulationLimitRuleSeed[] => {
  const condition = (zone: string, metric: RegulationLimitMetric) =>
    ordinance.conditions?.find(
      (item) => item.zone === zone && item.metric === metric,
    )
  const provisos = (zone: string, metric: RegulationLimitMetric) =>
    (ordinance.provisos ?? [])
      .filter((item) => item.zone === zone && item.metric === metric)
      .map(({kind = '한도변경', condition, maxPercent, text}) => ({
        kind,
        condition,
        maxPercent,
        sourceText: text,
      }))
  const articleNo = (zone: string, metric: RegulationLimitMetric) =>
    ordinance.articleNos?.find(
      (item) => item.zone === zone && item.metric === metric,
    )?.no
  const common = {
    authorityLevel: '조례' as const,
    jurisdiction: ordinance.jurisdiction,
    minPercent: null,
    sourceTitle: ordinance.title,
    sourceUrl: `https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=${ordinance.officialId}`,
    officialId: ordinance.officialId,
    promulgationNo: ordinance.promulgationNo,
    effectiveFrom: ordinance.effectiveFrom,
    effectiveTo: ordinance.effectiveTo ?? null,
  }
  return ordinance.items.flatMap(
    ([no, zone, coverage, coverageText, floorArea, floorAreaText]) =>
      (
        [
          ['건폐율', coverage, coverageText, ordinance.coverageArticle],
          ['용적률', floorArea, floorAreaText, ordinance.floorAreaArticle],
        ] as const
      ).map(([metric, percent, text, article]) => ({
        ...common,
        metric,
        zoningDistrict: zone,
        maxPercent: percent,
        conditionFlag: condition(zone, metric)?.flag ?? null,
        conditionNote: condition(zone, metric)?.note ?? null,
        provisos: provisos(zone, metric),
        sourceArticle: ordinance.tableRows
          ? `${article} 제1호 연번 ${no}`
          : `${article}제${articleNo(zone, metric) ?? no}호`,
        sourceText: text,
      })),
  )
}
