/** 규칙 데이터로 공개공지 설치 대상인지와 최소 면적을 판정한다. 지자체 이름과 수치는 규칙에만 있다. */
import type {
  OpenSpaceReview,
  ReviewJudgment,
  ReviewObligation,
} from '@archi/types'
import Decimal from 'decimal.js'
import {partition, uniqBy} from 'lodash'
import {sqm} from '@/common/review/format-area'
import type {SiteZone} from '@/common/review/site-zones'
import {classifyUse, type UsePath} from '@/common/utils/building-uses'
import {
  describeInstallation,
  describeLandscaping,
  describeRelaxation,
  toSource,
} from './describe-rule'
import {
  matchUse,
  smallestFloorArea,
  targetNotes,
  type UseMatch,
} from './match-use'
import {minimumArea, ratioPercent, type MinimumArea} from './minimum-area'
import type {OpenSpaceRuleData, OpenSpaceTarget} from './rules'
import {selectRules, type SelectedRules} from './select-rules'
import {isTargetZone} from './target-zones'

export interface OpenSpaceInput {
  /** 법정동명(예: '경상북도 김천시 평화동'). 모르면 null */
  address: string | null
  /** 대지에 걸친 용도지역 */
  zones: SiteZone[]
  /** 해석하지 못한 용도지역 표기 */
  unknownZones: string[]
  inDistrictPlanArea: boolean
  buildingUse: string
  /** 주차장 면적을 포함한 연면적(㎡) */
  grossFloorArea: string
  /** 지상 층수. 모르면 null */
  groundFloors: number | null
  /** 모르면 null */
  siteArea: {sqm: string; from: '입력' | '토지대장'} | null
  referenceDate: string
}

/** 조건 하나의 판정. 갈림은 해석이나 세부 용도에 따라 결과가 달라지는 경우다. */
type Verdict = '충족' | '불충족' | '갈림' | '모름'

interface Check {
  verdict: Verdict
  /** 불충족이면 최종 기준에 적을 까닭 */
  conclusion?: string
  reason?: string
}

const ZONE_NOTICE =
  '특별자치시장·특별자치도지사·시장·군수·구청장이 지정·공고한 지역(건축법 제43조제1항제4호)이면 대상이 될 수 있습니다. 지정·공고 지역인지 확인하세요.'

const ZONE_REFERENCE =
  '건축법 제54조. 대지가 여러 지역에 걸치면 과반이 속하는 지역의 규정을 대지 전부에 적용하고(제1항), 녹지지역과 걸치면 각 지역의 규정을 적용합니다(제3항). 조례로 적용방법을 따로 정할 수 있습니다(제4항).'

const checkUse = (
  match: UseMatch | null,
  selected: SelectedRules,
  input: OpenSpaceInput,
): Check => {
  const {buildingUse, grossFloorArea} = input
  if (selected.decree === null) {
    return {
      verdict: '모름',
      reason: `기준일(${input.referenceDate})에 시행 중인 건축법 시행령 제27조의2가 규칙 테이블에 없어 대상 용도를 정하지 못했습니다.`,
    }
  }
  if (match === null) {
    return {
      verdict: '모름',
      reason: `'${buildingUse}'(연면적 ${sqm(grossFloorArea)})이 건축법 시행령 별표 1의 어느 용도인지 정하지 못했습니다.`,
    }
  }
  if (match.kind === '대상') return {verdict: '충족'}
  if (match.kind === '일부대상') return {verdict: '갈림'}
  return selected.ordinance
    ? {
        verdict: '불충족',
        conclusion: `시행령과 관할 조례가 정한 설치 대상 용도가 아닙니다(${buildingUse}).`,
      }
    : {
        verdict: '모름',
        reason: `시행령이 정한 대상 용도는 아니지만(${buildingUse}), 관할 조례가 대상 용도를 추가했을 수 있습니다.`,
      }
}

const checkFloorArea = (
  match: UseMatch | null,
  selected: SelectedRules,
  input: OpenSpaceInput,
): Check => {
  if (match === null || match.kind === '대상아님') return {verdict: '충족'}
  const {grossFloorArea} = input
  const threshold = smallestFloorArea(match.targets)
  if (new Decimal(grossFloorArea).gte(threshold)) return {verdict: '충족'}
  const below = `연면적 ${sqm(grossFloorArea)}가 설치 대상 규모인 ${sqm(threshold)}에 못 미칩니다.`
  // 조례는 시행령보다 작은 규모를 대상으로 더할 수 있어, 조례를 모르면 대상이 아니라고 하지 않는다.
  return selected.ordinance
    ? {verdict: '불충족', conclusion: below}
    : {
        verdict: '모름',
        reason: `${below} 시행령 기준으로는 대상이 아니지만, 관할 조례가 더 작은 규모를 대상으로 정했을 수 있습니다.`,
      }
}

const checkZones = ({zones, unknownZones}: OpenSpaceInput): Check => {
  if (zones.length === 0 || unknownZones.length > 0) {
    return {
      verdict: '모름',
      reason:
        unknownZones.length > 0
          ? `해석하지 못한 용도지역 표기(${unknownZones.join(', ')})가 있어 대상 지역인지 정하지 못했습니다.`
          : '용도지역을 확인하지 못해 대상 지역인지 정하지 못했습니다.',
    }
  }
  const [inside, outside] = partition(zones, ({name}) => isTargetZone(name))
  if (outside.length === 0) return {verdict: '충족'}
  if (inside.length > 0) return {verdict: '갈림'}
  return {
    verdict: '불충족',
    conclusion: `공개공지 설치 대상 지역이 아닙니다(${zones.map(({name}) => name).join(', ')}, 건축법 제43조제1항).`,
  }
}

interface AreaResult {
  minimum: MinimumArea | null
  /** 면적을 내지 못한 사유 */
  reason: string | null
}

const computeArea = (
  ordinance: OpenSpaceRuleData | null,
  uses: UsePath,
  input: OpenSpaceInput,
): AreaResult => {
  const {siteArea, grossFloorArea} = input
  // 관할 조례가 없는 사유는 selectRules가 따로 적는다.
  if (!ordinance) return {minimum: null, reason: null}
  const percent = ordinance.ratio
    ? ratioPercent(ordinance.ratio, uses, grossFloorArea)
    : null
  if (percent === null) {
    return {
      minimum: null,
      reason:
        '관할 조례에서 이 용도와 규모에 맞는 면적 비율을 찾지 못했습니다.',
    }
  }
  if (!siteArea) {
    return {
      minimum: null,
      reason:
        '대지면적을 확인하지 못해 최소 면적을 계산하지 못했습니다. 대지면적을 입력하세요.',
    }
  }
  return {minimum: minimumArea(siteArea.sqm, percent), reason: null}
}

/** 대상이 되는 경우 하나와 그 면적 */
interface AreaCase extends AreaResult {
  /** 경우가 하나뿐이면 null */
  label: string | null
}

const isLargeEnough = (
  targets: OpenSpaceTarget[],
  {grossFloorArea}: OpenSpaceInput,
): boolean => new Decimal(grossFloorArea).gte(smallestFloorArea(targets))

/**
 * 입력한 연면적에서 결과를 가르는 경우만 남긴다.
 * 조건을 가리지 못한 대상은, 그 조건이 맞을 때 대상이 되거나 비율이 달라지면 일부대상으로 본다.
 */
const narrowMatch = (
  match: UseMatch,
  ordinance: OpenSpaceRuleData | null,
  input: OpenSpaceInput,
): UseMatch => {
  if (match.kind === '대상아님') return match
  const options = match.options.filter(({targets}) =>
    isLargeEnough(targets, input),
  )
  if (match.kind === '대상' && isLargeEnough(match.targets, input)) {
    const percentOf = (uses: UsePath) =>
      ordinance?.ratio
        ? ratioPercent(ordinance.ratio, uses, input.grossFloorArea)
        : null
    const base = percentOf(match.uses)
    const differing = options.filter(({uses}) => percentOf(uses) !== base)
    return differing.length > 0
      ? {
          kind: '일부대상',
          targets: match.targets,
          options: differing,
          otherwise: match.uses,
        }
      : match
  }
  if (options.length === 0) return match
  return {
    kind: '일부대상',
    targets: options.flatMap(({targets}) => targets),
    options,
    otherwise: null,
  }
}

const otherLabel = ({buildingUse}: OpenSpaceInput) => `그 밖의 ${buildingUse}`

/** 대상이 되는 경우마다 최소 면적을 낸다. */
const areaCases = (
  match: UseMatch | null,
  ordinance: OpenSpaceRuleData | null,
  input: OpenSpaceInput,
): AreaCase[] => {
  if (match === null || match.kind === '대상아님') return []
  if (match.kind === '대상') {
    return [{label: null, ...computeArea(ordinance, match.uses, input)}]
  }
  const {options, otherwise} = match
  return [
    ...options.map(({label, uses}) => ({
      label,
      ...computeArea(ordinance, uses, input),
    })),
    ...(otherwise
      ? [
          {
            label: otherLabel(input),
            ...computeArea(ordinance, otherwise, input),
          },
        ]
      : []),
  ]
}

/** 모든 경우의 면적이 같으면 그 면적. 다르거나 내지 못한 경우가 있으면 null */
const commonMinimum = (cases: AreaCase[]): MinimumArea | null => {
  const [first, ...others] = uniqBy(cases, ({minimum}) => minimum?.percent)
  return others.length === 0 ? (first?.minimum ?? null) : null
}

/** 경우마다 면적이 다를 때 하나만 고르지 않고 모두 적는다. 낸 면적이 없으면 null */
const describeCases = (cases: AreaCase[]): string | null => {
  const texts = cases.flatMap(({label, minimum}) =>
    minimum ? [`${label} ${minimum.areaText} 이상`] : [],
  )
  return texts.length > 0 ? texts.join(', ') : null
}

/** 대상인 경우의 결과 문장 */
const targetCase = (
  minimum: MinimumArea | null,
): {applicability: ReviewObligation; result: string} =>
  minimum
    ? {
        applicability: '해당',
        result: `${minimum.areaText} 이상(${minimum.calculation})`,
      }
    : {
        applicability: '확인필요',
        result: '설치 대상이지만 최소 면적을 계산하지 못했습니다.',
      }

const useJudgment = (
  match: UseMatch,
  cases: AreaCase[],
  input: OpenSpaceInput,
): ReviewJudgment[] => {
  if (match.kind !== '일부대상') return []
  const {buildingUse} = input
  const {options, otherwise} = match
  const names = options.map(({label}) => label).join(', ')
  const isUseOnly = options.every(({kind}) => kind === '세부용도')
  const needsFloors = options.some(({targets}) =>
    targets.some(({condition}) => typeof condition?.minFloors === 'number'),
  )
  const subject = `${isUseOnly ? '용도' : '건축물'}(${names})`
  return [
    {
      question: otherwise
        ? `조례가 면적 비율을 다르게 정한 ${subject}인지`
        : `조례의 대상 ${subject}인지`,
      cases: [
        ...cases.map(({label, minimum}) => ({
          label: label ?? buildingUse,
          ...targetCase(minimum),
        })),
        ...(otherwise
          ? []
          : [
              {
                label: otherLabel(input),
                applicability: '해당없음' as const,
                result: `설치 대상 ${isUseOnly ? '용도가' : '건축물이'} 아닙니다.`,
              },
            ]),
      ],
      reference: `${otherwise ? `조례는 ${names}의 면적 비율을 다르게 정합니다.` : `조례는 이 규모의 ${buildingUse} 가운데 ${names}만 대상으로 정합니다.`}${needsFloors ? ' 지상 층수를 입력하면 층수 조건을 가립니다.' : ''}`,
    },
  ]
}

const zoneJudgment = (
  zones: SiteZone[],
  cases: AreaCase[],
): ReviewJudgment => ({
  question: '어느 용도지역 기준으로 볼지',
  cases: zones.map(({name, areaSqm}) => {
    const label = areaSqm === null ? name : `${name}(약 ${sqm(areaSqm)})`
    if (!isTargetZone(name)) {
      return {
        label,
        applicability: '해당없음' as const,
        result: '대상 지역이 아닙니다.',
      }
    }
    const minimum = commonMinimum(cases)
    const varied = minimum ? null : describeCases(cases)
    const {applicability, result} = targetCase(minimum)
    return {
      label,
      applicability:
        varied && cases.every((item) => item.minimum) ? '해당' : applicability,
      result: `대상 지역입니다. ${minimum || varied ? `대지면적 전체로 계산하면 ${varied ?? result}` : result}`,
    }
  }),
  reference: ZONE_REFERENCE,
})

const overall = (
  verdicts: Verdict[],
  hasMissing: boolean,
): ReviewObligation => {
  if (verdicts.includes('불충족')) return '해당없음'
  if (verdicts.includes('모름') || hasMissing) return '확인필요'
  return verdicts.includes('갈림') ? '직접판단' : '해당'
}

/** 설치 기준과 완화 산식. 설치 의무가 확정되지 않아도 설치할 때 지킬 기준이라 함께 보여 준다. */
const standards = ({ordinance, decree}: SelectedRules): string[] => {
  const relaxations = [ordinance, decree]
    .filter((rule) => rule !== null)
    .map(({authorityLevel, relaxation}) => {
      const text = describeRelaxation(relaxation)
      return text && `${text}(${authorityLevel})`
    })
    .filter((text) => text !== null)
  return [
    ...describeInstallation(ordinance?.installation ?? null),
    ...(relaxations.length > 0
      ? ['공개공지를 설치하면 용적률·높이를 완화받을 수 있음', ...relaxations]
      : []),
  ]
}

const conclude = (
  applicability: ReviewObligation,
  checks: Check[],
  cases: AreaCase[],
  selected: SelectedRules,
  /** 설치 대상인 것은 정해졌고 면적만 갈리는지 */
  isAreaOnly: boolean,
): string[] => {
  const minimum = commonMinimum(cases)
  const varied = describeCases(cases)
  switch (applicability) {
    case '해당없음':
      return checks
        .map(({conclusion}) => conclusion)
        .filter((text) => text !== undefined)
    case '해당':
      return [
        `공개공지등을 ${minimum!.areaText} 이상 설치(대지면적의 ${minimum!.percent}% 이상)`,
        ...standards(selected),
      ]
    case '직접판단':
      return [
        isAreaOnly
          ? '설치 대상입니다. 최소 면적은 아래 직접 판단할 것에 따라 달라집니다.'
          : '설치 의무가 있는지는 아래 직접 판단할 것에 따라 달라집니다.',
        ...standards(selected),
      ]
    case '확인필요':
      return isAreaOnly || checks.every(({verdict}) => verdict === '충족')
        ? [
            '용도·규모·지역은 설치 대상입니다. 최소 면적은 확인하지 못했습니다.',
            ...(varied ? [`면적을 확인한 경우: ${varied}.`] : []),
            ...standards(selected),
          ]
        : minimum
          ? [
              `설치 대상으로 확인되면 ${minimum.areaText} 이상입니다(${minimum.calculation}).`,
              ...standards(selected),
            ]
          : varied
            ? [
                `설치 대상으로 확인되면 경우에 따라 다릅니다: ${varied}.`,
                ...standards(selected),
              ]
            : []
  }
}

const toNotices = (
  input: OpenSpaceInput,
  match: UseMatch | null,
  zoneCheck: Check,
  selected: SelectedRules,
): string[] => {
  const {buildingUse, grossFloorArea, siteArea} = input
  const {ordinance} = selected
  return [
    `주차장 면적을 포함한 연면적으로 계산함(${sqm(grossFloorArea)}).`,
    `연면적 전부를 입력한 용도(${buildingUse})로 쓰는 것으로 봅니다. 여러 용도가 섞이면 용도별 바닥면적을 따로 확인하세요.`,
    siteArea?.from === '토지대장'
      ? `대지면적은 토지대장 면적(${sqm(siteArea.sqm)})을 썼습니다.`
      : null,
    ...(match ? targetNotes(match) : []),
    ['불충족', '갈림'].includes(zoneCheck.verdict) ? ZONE_NOTICE : null,
    ordinance ? describeLandscaping(ordinance.landscapingIncluded) : null,
  ].filter((notice) => notice !== null)
}

export const reviewOpenSpace = (
  input: OpenSpaceInput,
  allRules: OpenSpaceRuleData[],
): OpenSpaceReview => {
  const {
    address,
    buildingUse,
    grossFloorArea,
    groundFloors,
    zones,
    referenceDate,
  } = input
  const selected = selectRules(allRules, address, referenceDate)
  const {act, decree, ordinance, missingOrdinance} = selected
  const path = classifyUse(buildingUse, grossFloorArea)
  const match =
    path &&
    narrowMatch(
      matchUse(
        path,
        [ordinance, decree].filter((rule) => rule !== null),
        groundFloors,
      ),
      ordinance,
      input,
    )
  const checks = {
    use: checkUse(match, selected, input),
    floorArea: checkFloorArea(match, selected, input),
    zones: checkZones(input),
  }
  const list = Object.values(checks)
  const excluded = list.some(({verdict}) => verdict === '불충족')
  const isCandidate = match !== null && match.kind !== '대상아님'
  const cases = excluded ? [] : areaCases(match, ordinance, input)
  const minimum = commonMinimum(cases)
  const areaReason = cases.find(({reason}) => reason !== null)?.reason ?? null
  const isAreaOnly =
    match?.kind === '일부대상' &&
    match.otherwise !== null &&
    checks.zones.verdict === '충족'
  const applicability = overall(
    list.map(({verdict}) => verdict),
    missingOrdinance !== null || areaReason !== null,
  )
  const isConfirmed = applicability === '해당'
  return {
    key: 'open-space',
    category: '대지및배치',
    title: '공개공지',
    applicability,
    headline: isConfirmed ? `${minimum!.areaText} 이상` : null,
    conclusions: conclude(applicability, list, cases, selected, isAreaOnly),
    calculation: isConfirmed ? minimum!.calculation : null,
    minimumAreas: cases.map(({label, minimum: area}) => ({
      label,
      minimumAreaSqm: area?.areaSqm ?? null,
    })),
    legalBasis: [ordinance, decree, act]
      .filter((rule) => rule !== null)
      .map(toSource),
    districtPlan: input.inDistrictPlanArea
      ? {
          inDistrictPlanArea: true,
          message:
            '지구단위계획구역입니다. 고시된 지구단위계획에서 공개공지의 위치·면적을 따로 정했는지 확인하세요.',
        }
      : null,
    // 다른 조건 때문에 어느 경우로 보아도 대상이 아니면 판단할 것이 없다.
    judgments:
      excluded || !match
        ? []
        : [
            ...useJudgment(match, cases, input),
            ...(checks.zones.verdict === '갈림' && isCandidate
              ? [zoneJudgment(zones, cases)]
              : []),
          ],
    reasons: [
      missingOrdinance,
      ...list.map(({reason}) => reason ?? null),
      areaReason,
    ].filter((reason) => reason !== null),
    notices: toNotices(input, match, checks.zones, selected),
  }
}
