/** 별표를 setback_rule 행으로 옮기는 틀. 별표 한 칸에 거리가 여럿이면 rules를 나눈다. */
import type {
  SetbackBoundary,
  SetbackCondition,
  SetbackRuleData,
} from '@/setback/utils/rules'
import {COMMERCIAL_ZONES} from '@/setback/utils/zone-groups'

/** DB의 setback_rule 한 행(id·추출 주체·기록 시각 제외). 자동으로 읽은 값은 초안, 원문과 대조한 값은 원문대조로 둔다. */
export type SetbackRuleSeed = SetbackRuleData & {
  /** 법제처 일련번호(MST) */
  officialId: string
  promulgationNo: string
}

type SourceField =
  | 'authorityLevel'
  | 'jurisdiction'
  | 'sourceTitle'
  | 'sourceArticle'
  | 'sourceUrl'
  | 'sourceText'
  | 'officialId'
  | 'promulgationNo'
  | 'effectiveFrom'
  | 'effectiveTo'
  | 'verificationStatus'

/** 거리 하나와 그 조건. 적지 않은 조건은 제한이 없다. */
export type SetbackRuleSpec = Pick<SetbackRuleData, 'distanceM'> &
  Partial<
    Omit<
      SetbackRuleData,
      | SourceField
      | 'boundary'
      | 'itemKey'
      | 'facilityText'
      | 'criteriaText'
      | 'distanceM'
    >
  >

/** 별표의 한 칸 */
interface SetbackItem {
  /** 별표의 위치(예: '제1호다목') */
  key: string
  boundary: SetbackBoundary
  facilityText: string
  criteriaText: string
  rules: SetbackRuleSpec[]
}

export const defineSetbackRules = (
  source: Pick<SetbackRuleSeed, SourceField> & {items: SetbackItem[]},
): SetbackRuleSeed[] => {
  const {items, ...common} = source
  return items.flatMap(({key, boundary, facilityText, criteriaText, rules}) =>
    rules.map((rule, index) => ({
      uses: [],
      excludedUses: [],
      minFloorAreaSqm: null,
      maxFloorAreaSqm: null,
      zones: [],
      excludedZones: [],
      conditions: [],
      isFallback: false,
      maxDistanceM: null,
      measuredFrom: '건축물각부분' as const,
      notes: [],
      ...rule,
      ...common,
      boundary,
      itemKey: rules.length > 1 ? `${key}-${index + 1}` : key,
      facilityText,
      criteriaText,
    })),
  )
}

/** 산업단지에 건축하는 경우는 제외 */
export const NOT_INDUSTRIAL_COMPLEX: SetbackCondition = {
  kind: '산업단지',
  label: '산업단지',
  effect: '맞으면제외',
  minFloors: null,
}

export const applies = (
  kind: SetbackCondition['kind'],
  label: string,
): SetbackCondition => ({kind, label, effect: '맞으면적용', minFloors: null})

export const excludes = (
  kind: SetbackCondition['kind'],
  label: string,
): SetbackCondition => ({kind, label, effect: '맞으면제외', minFloors: null})

export const floorsFrom = (minFloors: number): SetbackCondition => ({
  kind: '층수',
  label: `${minFloors}층 이상`,
  effect: '맞으면적용',
  minFloors,
})

/** 준공업지역과 그 밖의 지역의 거리가 다르고, 공업지역(excludedZones)과 산업단지는 빼는 항목 */
export const byIndustrialZone = (
  rule: Omit<SetbackRuleSpec, 'distanceM' | 'zones'> &
    Required<Pick<SetbackRuleSpec, 'excludedZones'>>,
  semiIndustrial: string,
  others: string,
): SetbackRuleSpec[] => {
  const {excludedZones, conditions = []} = rule
  const base = {...rule, conditions: [...conditions, NOT_INDUSTRIAL_COMPLEX]}
  return [
    {
      ...base,
      zones: ['준공업지역'],
      excludedZones: [],
      distanceM: semiIndustrial,
    },
    {
      ...base,
      excludedZones: ['준공업지역', ...excludedZones],
      distanceM: others,
    },
  ]
}

/** 상업지역에서 자동식 소화설비를 설치하면 빼는 항목. 상업지역이 아니면 설비와 관계없이 적용한다. */
export const exceptSprinkledInCommercial = (
  rule: SetbackRuleSpec,
): SetbackRuleSpec[] => [
  {...rule, excludedZones: COMMERCIAL_ZONES},
  {
    ...rule,
    zones: COMMERCIAL_ZONES,
    conditions: [
      ...(rule.conditions ?? []),
      excludes('스프링클러', '자동식 소화설비'),
    ],
  },
]
