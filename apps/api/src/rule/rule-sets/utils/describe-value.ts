/** 규칙이 정한 값을 종류마다 사람이 읽는 문장으로 바꾼다. */
import type {RegulationLimitProviso} from '@archi/types'
import {sqm} from '@/common/review/format-area'
import {
  describeInstallation,
  describeRatio,
  describeRelaxation,
  LANDSCAPING,
} from '@/open-space/utils/describe-rule'
import type {OpenSpaceRuleData} from '@/open-space/utils/rules'
import type {RuleSetType} from '@/rule/entities/rule-set.entity'
import type {RuleResult} from '@/rule/entities/rule.entity'
import type {ClauseEffect} from '@/rule/height-regulations/utils/clause'
import type {
  ParkingFormula,
  ReviewCondition,
} from '@/rule/parking-requirements/utils/rules'
import {trimDecimal} from '@/rule/regulation-limits/utils/rules'
import {
  BOUNDARY_NAMES,
  MEASURED_PARTS,
  metersText,
} from '@/setback/utils/describe-rule'
import type {SetbackBoundary, SetbackMeasuredFrom} from '@/setback/utils/rules'

interface RuleValue {
  category: string
  values: string[]
  notes: string[]
}

const describeLimit = (result: RuleResult): RuleValue => {
  const {metric, maxPercent, minPercent, provisos} = result as RuleResult & {
    maxPercent: string
    minPercent: string | null
    provisos: RegulationLimitProviso[]
  }
  return {
    category: metric,
    values: [
      `${trimDecimal(maxPercent)}% 이하`,
      ...(minPercent === null ? [] : [`${trimDecimal(minPercent)}% 이상`]),
    ],
    notes: provisos.map(({sourceText}) => sourceText),
  }
}

const describeEffect = (effect: ClauseEffect): string[] => {
  if ('tiers' in effect) {
    return effect.tiers.map(({heightFromM, heightToM, distance}) => {
      const range = [
        heightFromM === null ? null : `${heightFromM}m 초과`,
        heightToM === null ? null : `${heightToM}m 이하`,
      ].filter((text) => text !== null)
      const space =
        distance.kind === 'FIXED_M'
          ? `${distance.valueM}m`
          : `해당 부분 높이의 ${distance.ratio}`
      return `높이 ${range.join(' ') || '전체'}: 인접 대지경계선에서 ${space} 이상`
    })
  }
  if ('baseBuilding' in effect) {
    const {baseBuilding, heightRatio, urbanHousingHeightRatio, minDistanceM} =
      effect
    const base = baseBuilding === 'SELF' ? '자기 건축물' : '낮은 건축물'
    return [
      `${base} 높이의 ${heightRatio} 이상 띄움`,
      ...(urbanHousingHeightRatio === null
        ? []
        : [`도시형 생활주택은 ${base} 높이의 ${urbanHousingHeightRatio} 이상`]),
      ...(minDistanceM === null ? [] : [`최소 ${minDistanceM}m`]),
    ]
  }
  if ('minDistanceM' in effect) {
    return [`인접 대지경계선에서 ${effect.minDistanceM}m 이상`]
  }
  if ('relaxation' in effect) {
    const {maxRatio, formula} = effect.relaxation
    return [
      ...(maxRatio === null ? [] : [`높이 한도의 ${maxRatio} 이하로 완화`]),
      ...(formula === null ? [] : [`완화 산식: 높이 한도 × (${formula})`]),
    ]
  }
  if ('maxHeightToDistanceRatio' in effect) {
    return [`높이 ≤ 수평거리 × ${effect.maxHeightToDistanceRatio}`]
  }
  if ('notApplied' in effect) {
    return [`적용하지 않음: ${effect.notApplied.join(', ')}`]
  }
  if ('maxHeightM' in effect) return [`최고 높이 ${effect.maxHeightM}m`]
  if ('minHeightM' in effect) return [`최저 높이 ${effect.minHeightM}m`]
  return [
    ...('maxFloors' in effect ? [`최고 ${effect.maxFloors}층`] : []),
    ...(effect.minFloors ? [`최저 ${effect.minFloors}층`] : []),
  ]
}

const describeHeight = (result: RuleResult): RuleValue => {
  const {metric, kind, effect, note, obligation} = result as RuleResult & {
    kind: string
    effect: ClauseEffect | null
    note: string | null
    obligation: string
  }
  const values = effect ? describeEffect(effect) : []
  return {
    category: metric,
    values: [
      ...(values.length > 0 ? values : ['값을 옮기지 않음. 원문 확인']),
      `${kind} · ${obligation}`,
    ],
    notes: note ? [note] : [],
  }
}

const describeSetback = (result: RuleResult): RuleValue => {
  const {metric, distanceM, maxDistanceM, measuredFrom, notes} =
    result as RuleResult & {
      distanceM: string | null
      maxDistanceM: string | null
      measuredFrom: SetbackMeasuredFrom
      notes: string[]
    }
  const boundary = metric.replace(/거리$/, '') as SetbackBoundary
  const range = [
    distanceM === null ? null : `${metersText(distanceM)} 이상`,
    maxDistanceM === null ? null : `${metersText(maxDistanceM)} 이하`,
  ].filter((text) => text !== null)
  return {
    category: BOUNDARY_NAMES[boundary],
    values:
      range.length > 0
        ? [range.join(' '), `${MEASURED_PARTS[measuredFrom]}까지`]
        : ['거리를 직접 적지 않음'],
    notes,
  }
}

const describeOpenSpace = (result: RuleResult): RuleValue => {
  const {
    metric,
    ratio,
    installation,
    relaxation,
    landscapingIncluded,
    notes,
    targetNote,
    areaBase,
  } = result as RuleResult &
    Pick<
      OpenSpaceRuleData,
      | 'ratio'
      | 'installation'
      | 'relaxation'
      | 'landscapingIncluded'
      | 'notes'
      | 'areaBase'
    > & {targetNote: string | null}
  const ratios = describeRatio(ratio)
  return {
    category: metric,
    values: [
      ...(ratios.length > 0 ? ratios : ['면적 비율을 정하지 않음']),
      ...describeInstallation(installation),
      LANDSCAPING[landscapingIncluded],
      describeRelaxation(relaxation),
    ].filter((line) => line !== null),
    notes: [
      ...(areaBase === '연면적합계'
        ? ['대상 규모를 연면적 합계로 잽니다.']
        : []),
      ...(targetNote ? [targetNote] : []),
      ...notes,
    ],
  }
}

const VERDICTS: Record<string, string> = {
  적합: '건축할 수 있음',
  부적합: '건축할 수 없음',
  조례확인: '조례로 정함',
}

const describeUse = (result: RuleResult): RuleValue => {
  const {verdict, list, basis, floorsByOrdinance} = result as RuleResult & {
    verdict: string
    list: string
    basis: string
    floorsByOrdinance: boolean
  }
  const category = VERDICTS[verdict] ?? verdict
  const listed =
    list === '건축할수있는건축물'
      ? '건축할 수 있는 건축물'
      : '건축할 수 없는 건축물'
  return {
    category,
    values: [
      category,
      ...(verdict === '조례확인'
        ? [`조례가 ${listed}로 정했는지 확인`]
        : [`별표의 ${listed}`]),
      ...(floorsByOrdinance ? ['층수는 조례로 따로 정할 수 있음'] : []),
    ],
    notes: [`별표를 부르는 조문: 시행령 ${basis}`],
  }
}

const describeParkingCondition = (condition: ReviewCondition): string => {
  const {uses, exceptUses, addressPrefixes, zones, belowSqm, fromSqm, note} =
    condition
  const scope = [
    uses && `용도 ${uses.join(', ')}`,
    exceptUses && `${exceptUses.join(', ')} 제외`,
    addressPrefixes && addressPrefixes.join(', '),
    zones && zones.join(', '),
    fromSqm && `${sqm(fromSqm)} 이상`,
    belowSqm && `${sqm(belowSqm)} 미만`,
  ].filter(Boolean)
  return scope.length > 0 ? `${note} (${scope.join(' · ')})` : note
}

const describeFormula = (formula: ParkingFormula): string[] => {
  if (formula.kind === '면제') return ['설치 의무 없음']
  if (formula.kind === '별도기준') return ['별도 기준', formula.note]
  const {bands, roundUp, multiplier} = formula
  return [
    ...bands.map(({overSqm, baseSpaces, sqmPerSpace, inclusive}) => {
      const range =
        overSqm === '0'
          ? ''
          : `${sqm(overSqm)} ${inclusive ? '이상' : '초과'}: `
      const spaces = sqmPerSpace && `${sqm(sqmPerSpace)}당 1대`
      if (baseSpaces === '0') return `${range}${spaces ?? '0대'}`
      const extra = spaces && ` + 넘는 면적 ${spaces}`
      return `${range}${baseSpaces}대${extra ?? ''}`
    }),
    ...(multiplier ? [`산정한 대수의 ${multiplier}`] : []),
    ...(roundUp ? ['소수점 이하는 모두 1대로 봄'] : []),
  ]
}

const describeParking = (result: RuleResult): RuleValue => {
  const {metric, formula, reviewConditions, managementZones} =
    result as RuleResult & {
      formula: ParkingFormula
      reviewConditions: ReviewCondition[]
      managementZones: string[]
    }
  return {
    category: metric,
    values: describeFormula(formula),
    notes: [
      ...reviewConditions.map(describeParkingCondition),
      ...(managementZones.length > 0
        ? [`설치 대상으로 정한 관리지역: ${managementZones.join(', ')}`]
        : []),
    ],
  }
}

const DESCRIBERS: Record<RuleSetType, (result: RuleResult) => RuleValue> = {
  건폐율용적률: describeLimit,
  높이제한: describeHeight,
  대지안의공지: describeSetback,
  공개공지: describeOpenSpace,
  건물용도: describeUse,
  부설주차장: describeParking,
}

export const describeValue = (
  type: RuleSetType,
  result: RuleResult,
): RuleValue => DESCRIBERS[type](result)
