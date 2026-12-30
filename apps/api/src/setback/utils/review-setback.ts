/** 규칙 데이터로 건축선과 인접 대지경계선에서 띄어야 할 거리를 판정한다. 지자체 이름과 수치는 규칙에만 있다. */
import type {
  ReviewObligation,
  ReviewSource,
  SetbackBoundaryDistance,
  SetbackReview,
} from '@archi/types'
import Decimal from 'decimal.js'
import {groupBy, uniq} from 'lodash'
import {sqm} from '@/common/review/format-area'
import {
  selectRulesByLevel,
  type MissingOrdinance,
} from '@/common/review/select-rules'
import type {SiteZone} from '@/common/review/site-zones'
import {classifyUse, type UsePath} from '@/common/utils/building-uses'
import {withDirection} from '@/common/utils/korean-particle'
import {ZONING_DISTRICTS} from '@/rule/regulation-limits/utils/zoning-districts'
import {
  coversUse,
  coversZone,
  decideDistance,
  decisionCases,
  isSpecialBuilding,
  isWithinFloorArea,
  type DecideInput,
  type Decision,
  type Distance,
} from './decide-distance'
import {
  BOUNDARIES,
  BOUNDARY_NAMES,
  describeAct,
  describeDecree,
  describeMatch,
  distanceConclusion,
  distancesText,
  listedUses,
  rangeText,
  shortDistances,
  toSource,
  type DecreeMatch,
} from './describe-rule'
import {ordinanceDate} from './early-ordinances'
import {toJudgments} from './judgments'
import type {SetbackBoundary, SetbackRuleData} from './rules'
import {COMMERCIAL_ZONES} from './zone-groups'

export interface SetbackInput {
  /** 법정동명(예: '경상북도 김천시 평화동'). 모르면 null */
  address: string | null
  /** 대지에 걸친 용도지역 */
  zones: SiteZone[]
  /** 해석하지 못한 용도지역 표기 */
  unknownZones: string[]
  inDistrictPlanArea: boolean
  inIndustrialComplex: boolean
  buildingUse: string
  /** 주차장 면적을 포함한 연면적(㎡) */
  grossFloorArea: string
  /** 지상 층수. 모르면 null */
  groundFloors: number | null
  referenceDate: string
}

/** 경계선 하나의 결과 */
type BoundaryResult = {boundary: SetbackBoundary} & (
  | {state: '해당'; distances: Distance[]; decision: Decision}
  | {state: '해당없음'; decision: Decision}
  | {state: '직접판단'; decision: Decision}
  /** reason이 null이면 두 경계선에 공통인 사유를 따로 적는다 */
  | {state: '확인필요'; reason: string | null; decision: Decision | null}
)

/** 별표 2 비고 2)에서 빠지는 용도(별표 1 제1호, 제2호, 제17호부터 제19호까지) */
const NO_ROAD_EXCEPTION = [
  '단독주택',
  '공동주택',
  '공장',
  '창고시설',
  '위험물 저장 및 처리 시설',
]

const missingReason = (missing: MissingOrdinance): string => {
  switch (missing.kind) {
    case '주소모름':
      return '대지의 법정동을 확인하지 못해 관할 건축조례를 고르지 못했습니다.'
    case '상위조례만': {
      const {name, county, metropolis} = missing
      return `${name}은 ${metropolis}와 별도로 건축조례를 둘 수 있는데 ${county}의 조례를 수집하지 못했습니다. 어느 조례를 적용하는지 확인해야 합니다.`
    }
    case '미수집':
      return '관할 건축조례의 대지 안의 공지 기준을 수집하지 못했습니다. 띄어야 할 거리는 조례로 정하므로 조례를 확인해야 합니다(건축법 제58조).'
  }
}

const isZoneKnown = ({zones, unknownZones}: SetbackInput): boolean =>
  zones.length > 0 && unknownZones.length === 0

const toDecideInput = (input: SetbackInput, uses: UsePath): DecideInput => {
  const {zones, grossFloorArea, groundFloors, inIndustrialComplex} = input
  return {
    uses,
    grossFloorArea,
    // 용도지역을 모르면 모든 지역으로 따져, 어느 지역이어도 같은 결과만 쓴다.
    zones: isZoneKnown(input)
      ? zones.map(({name}) => name)
      : [...ZONING_DISTRICTS],
    groundFloors,
    inIndustrialComplex,
  }
}

const rulesOf = (
  rules: SetbackRuleData[],
  boundary: SetbackBoundary,
): SetbackRuleData[] => rules.filter((rule) => rule.boundary === boundary)

const reviewBoundary = (
  boundary: SetbackBoundary,
  ordinances: SetbackRuleData[],
  uses: UsePath | null,
  input: SetbackInput,
  onMatch?: (rule: SetbackRuleData) => void,
): BoundaryResult => {
  if (ordinances.length === 0 || uses === null) {
    return {boundary, state: '확인필요', reason: null, decision: null}
  }
  const decision = decideDistance(
    rulesOf(ordinances, boundary),
    toDecideInput(input, uses),
    onMatch,
  )
  if (decision.isSplit) {
    const {unknownZones} = input
    return decision.dimension.kind === '용도지역' && !isZoneKnown(input)
      ? {
          boundary,
          state: '확인필요',
          reason: `${unknownZones.length > 0 ? `해석하지 못한 용도지역 표기(${unknownZones.join(', ')})가 있어` : '용도지역을 확인하지 못해'} ${BOUNDARY_NAMES[boundary]}에서 띄어야 할 거리를 정하지 못했습니다.`,
          decision: null,
        }
      : {boundary, state: '직접판단', decision}
  }
  const {distances} = decision.outcome
  const unwritten = distances.find(({meters}) => meters === null)
  if (unwritten) {
    return {
      boundary,
      state: '확인필요',
      reason: `조례가 ${BOUNDARY_NAMES[boundary]}에서 띄어야 할 거리를 직접 적지 않았습니다(${unwritten.rule.criteriaText}).`,
      decision,
    }
  }
  return distances.length > 0
    ? {boundary, state: '해당', distances, decision}
    : {boundary, state: '해당없음', decision}
}

const combine = (results: BoundaryResult[]): ReviewObligation => {
  const order: ReviewObligation[] = ['확인필요', '직접판단', '해당']
  return (
    order.find((state) => results.some((result) => result.state === state)) ??
    '해당없음'
  )
}

/** 건물 배치에 쓸 숫자. 처마선과 외벽선의 거리가 따로 있으면 어느 쪽도 모자라지 않게 큰 값을 준다. */
const toDistances = (results: BoundaryResult[]): SetbackBoundaryDistance[] =>
  results.map(({boundary, state, decision}) => ({
    boundary,
    applicability: state,
    cases: decision
      ? decisionCases(decision).map(({labels, outcome: {distances}}) => {
          const isUnwritten = distances.some(({meters}) => meters === null)
          return {
            label: labels.length > 0 ? labels.join(' · ') : null,
            meters: isUnwritten
              ? null
              : Decimal.max(
                  0,
                  ...distances.map(({meters}) => meters!),
                ).toFixed(),
            text:
              isUnwritten || distances.length === 0
                ? null
                : distancesText(distances),
          }
        })
      : [],
  }))

const HEADLINE_NAMES: Record<SetbackBoundary, string> = {
  건축선: '건축선',
  인접대지경계선: '인접 대지',
}

/** 한쪽이라도 거리가 정해졌으면 두 경계선을 모두 적는다. */
const toHeadline = (results: BoundaryResult[]): string | null =>
  results.some(({state}) => state === '해당')
    ? results
        .map((result) => {
          const value =
            result.state === '해당'
              ? shortDistances(result.distances)
              : result.state
          return `${HEADLINE_NAMES[result.boundary]} ${value}`
        })
        .join(' · ')
    : null

/** 시행령 별표에서 이 건물에 맞은 줄. 의무 거리가 아니라 조례가 정할 수 있는 범위다. */
const matchDecrees = (
  decrees: SetbackRuleData[],
  uses: UsePath | null,
  input: SetbackInput,
): DecreeMatch[] =>
  uses === null
    ? []
    : BOUNDARIES.flatMap((boundary) =>
        decisionCases(
          decideDistance(
            rulesOf(decrees, boundary),
            toDecideInput(input, uses),
          ),
        ).flatMap(({outcome}) =>
          outcome.distances.map(({rule}) => ({boundary, rule, outcome})),
        ),
      )

/** 용도와 규모는 맞는데 용도지역이나 산업단지 때문에 빠졌으면 그 지역 이름 */
const excludedPlace = (
  rules: SetbackRuleData[],
  uses: UsePath,
  input: SetbackInput,
): string | null => {
  const {zones, grossFloorArea, inIndustrialComplex} = input
  if (!isZoneKnown(input)) return null
  const named = rules.filter(
    (rule) =>
      rule.uses.length > 0 &&
      !isSpecialBuilding(rule) &&
      coversUse(rule, uses) &&
      isWithinFloorArea(rule, grossFloorArea),
  )
  const names = zones.map(({name}) => name)
  if (
    named.length > 0 &&
    names.every((zone) => named.every((rule) => !coversZone(rule, zone)))
  ) {
    const commercial: string[] = COMMERCIAL_ZONES
    const isCommercial =
      names.every((name) => commercial.includes(name)) &&
      named.some(({excludedZones}) =>
        COMMERCIAL_ZONES.every((zone) => excludedZones.includes(zone)),
      )
    return isCommercial ? '상업지역' : names.join('·')
  }
  const isComplexExcluded =
    inIndustrialComplex &&
    named.some(({conditions}) =>
      conditions.some(({kind}) => kind === '산업단지'),
    )
  return isComplexExcluded ? '산업단지' : null
}

const scaleText = (input: SetbackInput): string => {
  const {buildingUse, grossFloorArea, groundFloors} = input
  return [
    buildingUse,
    sqm(grossFloorArea),
    groundFloors === null ? null : `${groundFloors}층`,
  ]
    .filter((text) => text !== null)
    .join(', ')
}

/** 경계선마다 한 줄씩, 항상 두 줄이다. */
const conclude = (
  results: BoundaryResult[],
  ordinances: SetbackRuleData[],
  decreeMatches: DecreeMatch[],
  uses: UsePath | null,
  input: SetbackInput,
): string[] => {
  const places = results.map(({boundary, state}) =>
    state === '해당없음' && uses
      ? excludedPlace(rulesOf(ordinances, boundary), uses, input)
      : null,
  )
  // 용도와 규모는 처음 한 번만 적는다.
  const firstMismatch = results.findIndex(
    ({state}, index) => state === '해당없음' && places[index] === null,
  )
  return results.map((result, index) => {
    const {boundary, state} = result
    const name = BOUNDARY_NAMES[boundary]
    switch (state) {
      case '해당':
        return distanceConclusion(boundary, result.distances)
      case '직접판단':
        return `${name}: 아래 직접 판단할 것에 따라 달라짐`
      case '해당없음': {
        const place = places[index]
        const target = place
          ? `${place}의 ${input.buildingUse}`
          : `이 용도와 규모${index === firstMismatch ? `(${scaleText(input)})` : ''}`
        return `${name}: 조례가 ${target}에는 띄어야 할 거리를 정하지 않음`
      }
      case '확인필요': {
        const ranges = uniq(
          decreeMatches
            .filter((match) => match.boundary === boundary)
            .map(({rule}) => rangeText(rule)),
        )
        return ranges.length === 1
          ? `${name}: 조례가 ${ranges[0]}에서 정함. 정확한 거리는 확인하지 못함`
          : `${name}: 거리를 확인하지 못함`
      }
    }
  })
}

/** 이 건물에 쓰인 조례의 행과 그 경우 */
const matchedOrdinances = (results: BoundaryResult[]) =>
  results.flatMap(({boundary, decision}) =>
    decision
      ? decisionCases(decision).flatMap(({outcome}) =>
          outcome.distances.map(({rule}) => ({boundary, rule, outcome})),
        )
      : [],
  )

const toLegalBasis = (
  acts: SetbackRuleData[],
  ordinances: SetbackRuleData[],
  results: BoundaryResult[],
  decreeMatches: DecreeMatch[],
  input: SetbackInput,
): ReviewSource[] => {
  const lines = uniq(
    matchedOrdinances(results).map(
      ({boundary, rule, outcome}) =>
        `${BOUNDARY_NAMES[boundary]}: ${describeMatch(rule, outcome)}`,
    ),
  )
  const [ordinance] = ordinances
  const [decree] = decreeMatches
  const [act] = acts
  return [
    ordinance &&
      toSource(
        ordinance,
        lines.length > 0
          ? lines
          : [
              `거리를 정한 용도: ${listedUses(ordinances)}`,
              ...(results.every(({state}) => state === '해당없음')
                ? [`입력한 용도와 규모(${scaleText(input)})에 맞는 항목이 없음`]
                : []),
            ],
      ),
    decree &&
      toSource(decree.rule, describeDecree(decreeMatches, lines.length > 0)),
    act && toSource(act, [describeAct(act)]),
  ].filter((source) => source !== undefined)
}

/** 한옥처럼 입력한 용도로는 나타나지 않지만 거리가 따로 있는 건축물 */
const specialBuildingNotices = (
  ordinances: SetbackRuleData[],
  uses: UsePath | null,
  input: SetbackInput,
): string[] => {
  if (uses === null) return []
  const rules = ordinances.filter(
    (rule) =>
      isSpecialBuilding(rule) &&
      rule.distanceM !== null &&
      coversUse(rule, uses) &&
      isWithinFloorArea(rule, input.grossFloorArea) &&
      input.zones.some(({name}) => coversZone(rule, name)),
  )
  const byLabel = groupBy(
    rules,
    ({conditions}) => conditions.find(({kind}) => kind === '별도대상')!.label,
  )
  return Object.entries(byLabel).map(([label, items]) => {
    const texts = BOUNDARIES.flatMap((boundary) => {
      const distances = rulesOf(items, boundary).map((rule) => ({
        measuredFrom: rule.measuredFrom,
        meters: rule.distanceM,
        rule,
      }))
      return distances.length > 0
        ? [`${BOUNDARY_NAMES[boundary]}에서 ${distancesText(distances)}`]
        : []
    })
    return `${label}이면 ${texts.join(', ')} 띄웁니다.`
  })
}

const toNotices = (
  results: BoundaryResult[],
  ordinances: SetbackRuleData[],
  uses: UsePath | null,
  input: SetbackInput,
): string[] => {
  const {buildingUse, grossFloorArea, referenceDate} = input
  const [ordinance] = ordinances
  const isNone = (boundary: SetbackBoundary) =>
    results.some(
      (result) => result.boundary === boundary && result.state === '해당없음',
    )
  const hasFrontage = !isNone('건축선')
  const hasRoadException =
    uses !== null && !uses.some((use) => NO_ROAD_EXCEPTION.includes(use))
  return [
    ordinance && ordinance.effectiveFrom > referenceDate
      ? `${ordinance.sourceTitle}는 ${ordinance.effectiveFrom}에 시행합니다. 아직 시행 전이지만 이 조례로 판정했습니다.`
      : null,
    isNone('인접대지경계선')
      ? '인접 대지경계선은 민법 제242조의 0.5m 이상 거리와 정북 일조 거리를 따로 확인하세요.'
      : null,
    `주차장 면적을 포함한 연면적(${sqm(grossFloorArea)}) 전부를 ${withDirection(buildingUse)} 쓰는 것으로 봅니다.`,
    hasFrontage
      ? '건축선은 도로 경계선과 다를 수 있습니다. 도로 폭이 모자라거나 건축선이 따로 지정되어 있으면 물러난 선에서 잽니다.'
      : null,
    hasFrontage && hasRoadException
      ? '너비 20m 이상 도로를 포함해 2개 이상의 도로에 접하면, 그 20m 이상 도로 쪽에는 건축선 거리를 적용하지 않습니다(시행령 별표 2 비고).'
      : null,
    '맞벽 건축과 연결복도에는 적용하지 않습니다(건축법 제59조).',
    ...uniq(matchedOrdinances(results).flatMap(({rule}) => rule.notes)),
    ...specialBuildingNotices(ordinances, uses, input),
  ].filter((notice) => notice !== null)
}

export const reviewSetback = (
  input: SetbackInput,
  allRules: SetbackRuleData[],
  onMatch?: (rule: SetbackRuleData) => void,
): SetbackReview => {
  const {
    address,
    buildingUse,
    grossFloorArea,
    zones,
    inDistrictPlanArea,
    referenceDate,
  } = input
  const {acts, decrees} = selectRulesByLevel(allRules, address, referenceDate)
  const {ordinances, missing} = selectRulesByLevel(
    allRules,
    address,
    ordinanceDate(address, referenceDate),
  )
  const uses = classifyUse(buildingUse, grossFloorArea)
  const results = BOUNDARIES.map((boundary) =>
    reviewBoundary(boundary, ordinances, uses, input, onMatch),
  )
  const decreeMatches = matchDecrees(decrees, uses, input)
  const splits = results.flatMap((result) =>
    result.state === '직접판단'
      ? [{boundary: result.boundary, decision: result.decision}]
      : [],
  )
  return {
    key: 'setback',
    category: '대지및배치',
    title: '대지 안의 공지',
    applicability: combine(results),
    headline: toHeadline(results),
    conclusions: conclude(results, ordinances, decreeMatches, uses, input),
    calculation: null,
    distances: toDistances(results),
    legalBasis: toLegalBasis(acts, ordinances, results, decreeMatches, input),
    districtPlan: inDistrictPlanArea
      ? {
          inDistrictPlanArea: true,
          message:
            '지구단위계획구역입니다. 고시된 지구단위계획에서 건축한계선·벽면선을 따로 정했는지 확인하세요.',
        }
      : null,
    judgments:
      uses && ordinances[0]
        ? toJudgments(splits, zones, ordinances[0], uses.at(-1)!)
        : [],
    reasons: [
      missing && missingReason(missing),
      uses === null
        ? `'${buildingUse}'(연면적 ${sqm(grossFloorArea)})이 건축법 시행령 별표 1의 어느 용도인지 정하지 못했습니다.`
        : null,
      ...results.map((result) =>
        result.state === '확인필요' ? result.reason : null,
      ),
    ].filter((reason) => reason !== null),
    notices: toNotices(results, ordinances, uses, input),
  }
}
