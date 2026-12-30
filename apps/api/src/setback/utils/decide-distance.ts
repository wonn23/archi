/**
 * 경계선 하나의 띄어야 할 거리를 정한다.
 * 입력으로 알 수 없는 것(세부 용도, 층수, 소화설비 등)은 모든 경우를 따져, 결과가 갈리는 것만 갈래로 남긴다.
 */
import Decimal from 'decimal.js'
import {uniq, uniqBy} from 'lodash'
import {classifyUse, type UsePath} from '@/common/utils/building-uses'
import type {
  SetbackCondition,
  SetbackConditionKind,
  SetbackMeasuredFrom,
  SetbackRuleData,
} from './rules'

export interface Distance {
  measuredFrom: SetbackMeasuredFrom
  /** 다른 법을 따르라고만 적었으면 null */
  meters: string | null
  rule: SetbackRuleData
}

/** 결과가 하나로 정해진 경우. distances가 비면 띄어야 할 거리가 없다. */
export interface Outcome {
  distances: Distance[]
  uses: UsePath
  zone: string
  /** 자동식 소화설비를 설치한 경우인지 */
  isSprinkled: boolean
}

export type DimensionKind = '용도지역' | '세부용도' | SetbackConditionKind

/** 결과를 가르는 질문 하나 */
export interface Dimension {
  kind: DimensionKind
  label: string
}

interface Branch {
  label: string
  decision: Decision
}

export type Decision =
  | {isSplit: false; outcome: Outcome}
  | {isSplit: true; dimension: Dimension; branches: Branch[]}

export interface DecideInput {
  /** 입력한 용도의 분류 */
  uses: UsePath
  grossFloorArea: string
  /** 따져 볼 용도지역 */
  zones: string[]
  groundFloors: number | null
  inIndustrialComplex: boolean
}

interface Scenario {
  uses: UsePath
  zone: string
  floors: number | null
  facts: ReadonlyMap<string, boolean>
}

interface Question {
  dimension: Dimension
  options: Array<{label: string; apply: (scenario: Scenario) => Scenario}>
}

/** 주택법의 도시형 생활주택은 건축법으로는 이 가운데 하나다. */
const URBAN_HOUSING = '도시형생활주택'
const URBAN_HOUSING_TYPES = ['아파트', '연립주택', '다세대주택']

export const isWithinFloorArea = (
  {minFloorAreaSqm, maxFloorAreaSqm}: SetbackRuleData,
  grossFloorArea: string,
): boolean => {
  const area = new Decimal(grossFloorArea)
  return (
    (minFloorAreaSqm === null || area.gte(minFloorAreaSqm)) &&
    (maxFloorAreaSqm === null || area.lt(maxFloorAreaSqm))
  )
}

export const coversUse = (
  {uses, excludedUses}: SetbackRuleData,
  path: UsePath,
): boolean =>
  (uses.length === 0 || path.some((use) => uses.includes(use))) &&
  !path.some((use) => excludedUses.includes(use))

const isIn = (zones: string[], zone: string): boolean => zones.includes(zone)

export const coversZone = (
  {zones, excludedZones}: SetbackRuleData,
  zone: string,
): boolean =>
  (zones.length === 0 || isIn(zones, zone)) && !isIn(excludedZones, zone)

export const isSpecialBuilding = ({conditions}: SetbackRuleData): boolean =>
  conditions.some(({kind}) => kind === '별도대상')

const factKey = ({kind, label}: SetbackCondition): string => `${kind} ${label}`

const isMet = (
  condition: SetbackCondition,
  {floors, facts}: Scenario,
  inIndustrialComplex: boolean,
): boolean => {
  const {kind, minFloors} = condition
  if (kind === '산업단지') return inIndustrialComplex
  if (kind === '층수') {
    return floors !== null && minFloors !== null && floors >= minFloors
  }
  return facts.get(factKey(condition)) ?? false
}

/** 같은 위치에서 재는 거리는 가장 큰 것만 남긴다. 거리가 같으면 별표에서 먼저 나온 행을 쓴다. */
const largest = (rules: SetbackRuleData[]): Distance[] => {
  const unknown = rules.find(({distanceM}) => distanceM === null)
  if (unknown) {
    return [{measuredFrom: unknown.measuredFrom, meters: null, rule: unknown}]
  }
  const distances = uniq(rules.map(({measuredFrom}) => measuredFrom)).map(
    (measuredFrom) => {
      const rule = rules
        .filter((item) => item.measuredFrom === measuredFrom)
        .reduce((max, item) =>
          new Decimal(item.distanceM!).gt(max.distanceM!) ? item : max,
        )
      return {measuredFrom, meters: rule.distanceM!, rule}
    },
  )
  // 건축물의 모든 부분을 띄우면 그보다 짧은 처마선·외벽선 거리는 저절로 지켜진다.
  const whole = distances.find(
    ({measuredFrom}) => measuredFrom === '건축물각부분',
  )
  return distances.filter(
    (item) =>
      !whole || item === whole || new Decimal(item.meters).gt(whole.meters),
  )
}

const evaluate = (
  rules: SetbackRuleData[],
  scenario: Scenario,
  inIndustrialComplex: boolean,
  onMatch?: (rule: SetbackRuleData) => void,
): Outcome => {
  const {uses, zone, facts} = scenario
  const matched = rules.filter(
    (rule) =>
      coversUse(rule, uses) &&
      coversZone(rule, zone) &&
      rule.conditions.every(
        (condition) =>
          isMet(condition, scenario, inIndustrialComplex) ===
          (condition.effect === '맞으면적용'),
      ),
  )
  const specific = matched.filter(({isFallback}) => !isFallback)
  const selected = specific.length > 0 ? specific : matched
  // 최댓값 선택과 같은 결과의 갈래 병합 전에 가능한 미결 예외를 기록한다.
  if (onMatch) selected.forEach(onMatch)
  return {
    distances: largest(selected),
    uses,
    zone,
    isSprinkled: [...facts].some(
      ([key, value]) => value && key.startsWith('스프링클러'),
    ),
  }
}

const zoneQuestion = (zones: string[]): Question => ({
  dimension: {kind: '용도지역', label: '용도지역'},
  options: zones.map((zone) => ({
    label: zone,
    apply: (scenario) => ({...scenario, zone}),
  })),
})

/** 규칙이 이름을 적은 세부 용도와 '그 밖'으로 나눈다. */
const useQuestion = (
  rules: SetbackRuleData[],
  {uses, grossFloorArea}: DecideInput,
): Question => {
  const [name = ''] = uses
  const option = (label: string, path: UsePath) => ({
    label,
    apply: (scenario: Scenario) => ({...scenario, uses: path}),
  })
  const named = uniq(
    rules.flatMap((rule) => [...rule.uses, ...rule.excludedUses]),
  )
    .filter((use) => use !== URBAN_HOUSING)
    .map((use) => ({use, path: classifyUse(use, grossFloorArea) ?? []}))
    .filter(({path}) => path.indexOf(name) > 0)
  return {
    dimension: {kind: '세부용도', label: name},
    options: uses.includes(URBAN_HOUSING)
      ? URBAN_HOUSING_TYPES.map((type) => option(type, [type, ...uses]))
      : [
          ...named.map(({use, path}) => option(use, path)),
          option(`그 밖의 ${name}`, uses),
        ],
  }
}

const floorsQuestion = (conditions: SetbackCondition[]): Question[] => {
  const thresholds = uniq(
    conditions.flatMap(({kind, minFloors}) =>
      kind === '층수' && minFloors !== null ? [minFloors] : [],
    ),
  ).sort((a, b) => b - a)
  const lowest = thresholds.at(-1)
  if (lowest === undefined) return []
  const ranges = thresholds.map((from, index) => {
    const above = thresholds[index - 1]
    return {
      floors: from,
      label:
        above === undefined
          ? `${from}층 이상`
          : `${from}층 이상 ${above - 1}층 이하`,
    }
  })
  return [
    {
      dimension: {
        kind: '층수',
        label:
          thresholds.length === 1
            ? `${lowest}층 이상`
            : '지상 층수가 어느 구간',
      },
      options: [
        ...ranges,
        {floors: lowest - 1, label: `${lowest - 1}층 이하`},
      ].map(({floors, label}) => ({
        label,
        apply: (scenario) => ({...scenario, floors}),
      })),
    },
  ]
}

/** 대지 정보로 알 수 없는 조건. 앞에서 답하면 뒤의 질문이 필요 없어지는 것을 먼저 둔다. */
const FACTS: Array<{
  kind: SetbackConditionKind
  /** 조건이 맞는 경우와 맞지 않는 경우의 이름 */
  answers: (label: string) => [string, string]
}> = [
  {kind: '해석', answers: () => ['모든 용도', '나열한 용도만']},
  {kind: '구역', answers: (label) => [label, `${label} 외의 지역`]},
  {kind: '도로접면', answers: () => ['접함', '접하지 않음']},
  {kind: '기타', answers: (label) => [label, `${label} 아님`]},
  {kind: '스프링클러', answers: () => ['설치함', '설치하지 않음']},
]

const factQuestions = (conditions: SetbackCondition[]): Question[] =>
  FACTS.flatMap(({kind, answers}) =>
    uniqBy(
      conditions.filter((condition) => condition.kind === kind),
      factKey,
    ).map((condition) => {
      const {label} = condition
      const [met, unmet] = answers(label)
      const answer = (value: boolean) => (scenario: Scenario) => ({
        ...scenario,
        facts: new Map([...scenario.facts, [factKey(condition), value]]),
      })
      return {
        dimension: {kind, label},
        options: [
          {label: met, apply: answer(true)},
          {label: unmet, apply: answer(false)},
        ],
      }
    }),
  )

const outcomeKey = ({distances}: Outcome): string =>
  distances
    .map(({measuredFrom, meters, rule: {maxDistanceM}}) =>
      [
        measuredFrom,
        meters === null ? '모름' : new Decimal(meters).toFixed(),
        maxDistanceM ?? '',
      ].join(' '),
    )
    .join()

const decisionKey = (decision: Decision): string =>
  decision.isSplit
    ? JSON.stringify(
        decision.branches.map((branch) => [
          branch.label,
          decisionKey(branch.decision),
        ]),
      )
    : outcomeKey(decision.outcome)

/** 결과가 같은 경우를 하나로 묶는다. '그 밖'과 결과가 같은 세부 용도는 따로 적지 않는다. */
const mergeBranches = (branches: Branch[], kind: DimensionKind): Branch[] => {
  const rest = branches.at(-1)!
  const keyOf = ({decision}: Branch) => decisionKey(decision)
  const hasOther = kind === '세부용도' && rest.label.startsWith('그 밖의 ')
  const listed = hasOther
    ? branches.filter(
        (branch) => branch === rest || keyOf(branch) !== keyOf(rest),
      )
    : branches
  return uniqBy(listed, keyOf).map((branch) => ({
    ...branch,
    label: listed
      .filter((item) => keyOf(item) === keyOf(branch))
      .map(({label}) => label)
      .join(', '),
  }))
}

export const decideDistance = (
  allRules: SetbackRuleData[],
  input: DecideInput,
  onMatch?: (rule: SetbackRuleData) => void,
): Decision => {
  const {uses, grossFloorArea, zones, groundFloors, inIndustrialComplex} = input
  const rules = allRules.filter(
    (rule) =>
      !isSpecialBuilding(rule) && isWithinFloorArea(rule, grossFloorArea),
  )
  const start: Scenario = {
    uses,
    zone: '',
    floors: groundFloors,
    facts: new Map(),
  }
  const byUse = useQuestion(rules, input)
  const paths = byUse.options.map(({apply}) => apply(start).uses)
  const conditions = rules
    .filter(
      (rule) =>
        paths.some((path) => coversUse(rule, path)) &&
        zones.some((zone) => coversZone(rule, zone)),
    )
    .flatMap((rule) => rule.conditions)
  const questions = [
    zoneQuestion(zones),
    ...(groundFloors === null ? floorsQuestion(conditions) : []),
    ...factQuestions(conditions),
    byUse,
  ]
  const decide = (
    scenario: Scenario,
    [next, ...others]: Question[],
  ): Decision => {
    if (!next) {
      return {
        isSplit: false,
        outcome: evaluate(rules, scenario, inIndustrialComplex, onMatch),
      }
    }
    const branches = next.options.map(({label, apply}) => ({
      label,
      decision: decide(apply(scenario), others),
    }))
    const merged = mergeBranches(branches, next.dimension.kind)
    // 모두 같으면 조건이 가장 적은 마지막 경우를 대표로 쓴다.
    return merged.length === 1
      ? branches.at(-1)!.decision
      : {isSplit: true, dimension: next.dimension, branches: merged}
  }
  return decide(start, questions)
}

export interface DecisionCase {
  labels: string[]
  outcome: Outcome
}

/** 갈래의 끝까지 따라간 경우들 */
export const decisionCases = (decision: Decision): DecisionCase[] =>
  decision.isSplit
    ? decision.branches.flatMap((branch) =>
        decisionCases(branch.decision).map(({labels, outcome}) => ({
          labels: [branch.label, ...labels],
          outcome,
        })),
      )
    : [{labels: [], outcome: decision.outcome}]

/** 결과를 가르는 질문들 */
export const decisionDimensions = (decision: Decision): Dimension[] =>
  decision.isSplit
    ? uniqBy(
        [
          decision.dimension,
          ...decision.branches.flatMap((branch) =>
            decisionDimensions(branch.decision),
          ),
        ],
        ({kind, label}) => `${kind} ${label}`,
      )
    : []
