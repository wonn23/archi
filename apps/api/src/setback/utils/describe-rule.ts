/** 대지 안의 공지 규칙과 거리를 화면에 보일 문장으로 바꾼다. */
import type {ReviewSource} from '@archi/types'
import Decimal from 'decimal.js'
import {isEqual, partition, uniq} from 'lodash'
import {sqm} from '@/common/review/format-area'
import {classifyUse, type UsePath} from '@/common/utils/building-uses'
import {withTopic} from '@/common/utils/korean-particle'
import type {Distance, Outcome} from './decide-distance'
import type {
  SetbackBoundary,
  SetbackMeasuredFrom,
  SetbackRuleData,
} from './rules'
import {COMMERCIAL_ZONES, zoneGroupNames} from './zone-groups'

export const BOUNDARIES: SetbackBoundary[] = ['건축선', '인접대지경계선']

export const BOUNDARY_NAMES: Record<SetbackBoundary, string> = {
  건축선: '건축선',
  인접대지경계선: '인접 대지경계선',
}

const PARTS: Record<SetbackMeasuredFrom, string> = {
  건축물각부분: '건축물의 각 부분',
  외벽선: '외벽선',
  처마선: '처마선',
}

/** DB의 소수점 아래 0을 지운다(예: '3.00' → '3m'). */
export const metersText = (value: string): string =>
  `${new Decimal(value).toFixed()}m`

const isWhole = ({measuredFrom}: Distance): boolean =>
  measuredFrom === '건축물각부분'

/** 접힌 줄에 쓰는 짧은 거리. 예: '3m 이상', '처마선 0.5m·외벽선 1m 이상' */
export const shortDistances = (distances: Distance[]): string =>
  `${distances
    .map((item) =>
      isWhole(item)
        ? metersText(item.meters!)
        : `${PARTS[item.measuredFrom]} ${metersText(item.meters!)}`,
    )
    .join('·')} 이상`

/** 예: '4m 이상', '처마선까지 0.5m 이상, 외벽선까지 1m 이상' */
export const distancesText = (distances: Distance[]): string =>
  distances
    .map((item) =>
      isWhole(item)
        ? `${metersText(item.meters!)} 이상`
        : `${PARTS[item.measuredFrom]}까지 ${metersText(item.meters!)} 이상`,
    )
    .join(', ')

/** 예: '건축선에서 건축물의 각 부분까지 3m 이상 띄움' */
export const distanceConclusion = (
  boundary: SetbackBoundary,
  distances: Distance[],
): string =>
  `${BOUNDARY_NAMES[boundary]}에서 ${distances
    .map(
      ({measuredFrom, meters}) =>
        `${PARTS[measuredFrom]}까지 ${metersText(meters!)} 이상`,
    )
    .join(', ')} 띄움`

export const rangeText = ({distanceM, maxDistanceM}: SetbackRuleData): string =>
  `${metersText(distanceM!)} 이상 ${metersText(maxDistanceM!)} 이하`

/** 규칙이 이 건물을 부르는 이름. 용도를 가리지 않는 규칙이면 '건축물' */
const facilityName = (rule: SetbackRuleData, uses: UsePath): string =>
  uses.find((use) => rule.uses.includes(use)) ??
  (rule.isFallback ? '그 밖의 건축물' : '건축물')

/** 규칙은 '초과'와 '이하'를 0.01㎡ 큰 값으로 적으므로 원문의 말로 되돌린다. */
const limitText = (area: string, whole: string, stepped: string): string => {
  const limit = new Decimal(area)
  return limit.isInteger()
    ? `${sqm(limit.toFixed())} ${whole}`
    : `${sqm(limit.floor().toFixed())} ${stepped}`
}

const areaText = ({
  minFloorAreaSqm,
  maxFloorAreaSqm,
}: SetbackRuleData): string => {
  const limits = [
    minFloorAreaSqm && limitText(minFloorAreaSqm, '이상', '초과'),
    maxFloorAreaSqm && limitText(maxFloorAreaSqm, '미만', '이하'),
  ].filter(Boolean)
  return limits.length > 0 ? `바닥면적 합계 ${limits.join(' ')}인 ` : ''
}

const zoneText = ({zones, excludedZones}: SetbackRuleData): string => {
  if (zones.length > 0) return `${zoneGroupNames(zones).join('·')}의 `
  return excludedZones.length > 0
    ? `${zoneGroupNames(excludedZones).join('·')}이 아닌 지역의 `
    : ''
}

/** 이 건물에 맞은 별표의 한 줄. 예: '상업지역이 아닌 지역의 바닥면적 합계 1,000㎡ 이상인 판매시설 2m 이상' */
export const describeMatch = (
  rule: SetbackRuleData,
  {distances, uses}: Outcome,
): string => {
  const {conditions, distanceM} = rule
  const [sprinklers, others] = partition(
    conditions.filter(({kind}) => kind !== '해석'),
    ({kind}) => kind === '스프링클러',
  )
  const floors = others.find(({kind}) => kind === '층수')
  const rest = others
    .filter(({kind}) => kind !== '층수')
    .map(
      ({label, effect}) => `${label}${effect === '맞으면제외' ? ' 제외' : ''}`,
    )
  const isSprinklerRule = sprinklers.length > 0
  return [
    // 소화설비 단서는 뒤에 따로 적으므로 앞에서 상업지역이라고 되풀이하지 않는다.
    isSprinklerRule ? '' : zoneText(rule),
    floors ? `${floors.label}인 ` : '',
    areaText(rule),
    facilityName(rule, uses),
    distanceM === null
      ? ': 거리를 직접 적지 않음'
      : ` ${distancesText(distances.filter((item) => item.rule === rule))}`,
    rest.length > 0 ? `(${rest.join(', ')})` : '',
    isSprinklerRule
      ? `. ${zoneGroupNames(COMMERCIAL_ZONES).join('·')}에서 자동식 소화설비를 설치한 ${uses.at(-1)}은 제외`
      : '',
  ].join('')
}

/** 별표가 짧게 적는 용도 이름 */
const SHORT_NAMES: Partial<Record<string, string>> = {창고시설: '창고'}
const LISTED_USES = 7

/** 조례가 거리를 정한 용도 */
export const listedUses = (rules: SetbackRuleData[]): string => {
  const names = uniq(
    rules.flatMap(({uses}) =>
      uses.map((use) => {
        // 규모에 따라 분류가 달라지는 이름은 큰 규모의 분류로 적는다.
        const category = classifyUse(use, '1000')?.at(-1) ?? use
        return SHORT_NAMES[category] ?? category
      }),
    ),
  )
  return names.length > LISTED_USES
    ? `${names.slice(0, LISTED_USES).join(', ')} 등`
    : names.join(', ')
}

/** 시행령 별표에서 이 건물에 맞은 줄 */
export interface DecreeMatch {
  boundary: SetbackBoundary
  rule: SetbackRuleData
  outcome: Outcome
}

/**
 * 조례가 정할 수 있는 범위. 같은 대상의 두 경계선은 한 줄로 합친다.
 * 규모 기준이 바로 위 조례 카드에 나오면(hasOrdinance) 대상을 되풀이하지 않는다.
 */
export const describeDecree = (
  matches: DecreeMatch[],
  hasOrdinance: boolean,
): string[] => {
  const subjectOf = ({rule, outcome: {uses}}: DecreeMatch): string =>
    [
      rule.zones.length > 0 && !isEqual(rule.zones, COMMERCIAL_ZONES)
        ? zoneText(rule)
        : '',
      areaText(rule),
      facilityName(rule, uses),
    ].join('')
  return uniq(matches.map(subjectOf)).map((subject) => {
    const items = matches.filter((match) => subjectOf(match) === subject)
    const ranges = BOUNDARIES.flatMap((boundary) => {
      const found = items.find((item) => item.boundary === boundary)
      return found
        ? [{name: BOUNDARY_NAMES[boundary], range: rangeText(found.rule)}]
        : []
    })
    const isSame =
      ranges.length > 1 && uniq(ranges.map(({range}) => range)).length === 1
    const text = isSame
      ? `건축선과 인접 대지경계선 모두 ${ranges[0]!.range}`
      : ranges.map(({name, range}) => `${name} ${range}`).join(', ')
    const isStated =
      hasOrdinance &&
      items.every(({rule: {minFloorAreaSqm}}) => minFloorAreaSqm !== null) &&
      uniq(matches.map(subjectOf)).length === 1
    return `조례가 정할 수 있는 범위: ${isStated ? '' : `${withTopic(subject)} `}${text}`
  })
}

export const describeAct = ({maxDistanceM}: SetbackRuleData): string =>
  `건축선과 인접 대지경계선에서 ${metersText(maxDistanceM!)} 이내의 범위에서 조례로 정하는 거리 이상을 띄움`

export const toSource = (
  rule: SetbackRuleData,
  summary: string[],
): ReviewSource => {
  const {
    authorityLevel,
    jurisdiction,
    sourceTitle,
    sourceArticle,
    sourceUrl,
    sourceText,
    effectiveFrom,
    verificationStatus,
  } = rule
  return {
    authorityLevel,
    jurisdiction,
    sourceTitle,
    sourceArticle,
    sourceUrl,
    effectiveFrom,
    summary,
    sourceText,
    verificationStatus,
  }
}
