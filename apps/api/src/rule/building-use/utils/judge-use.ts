/** 용도 단위 하나가 별표 하나에서 적합한지 판정한다. 입력값으로 가릴 수 없는 조건은 고르지 않고 남긴다. */
import {
  classOf,
  NEW_USE_PARTS,
  partsOf,
  type UsePart,
} from '@/rule/building-use/constants/use-parts'
import type {ItemRulePart} from '@/rule/building-use/constants/annex-rules'
import type {ReadAnnex, ReadItem} from './read-annex'

/**
 * - 조례: 시행령이 조례에 맡겨, 관할 조례를 봐야 적합한지 안다.
 * - 재확인: 별표가 개정돼 저장된 해석을 쓸 수 없다.
 */
export type UseVerdict = '적합' | '부적합' | '조례' | '재확인'

/** 판정에 쓰는 설계값. 모르는 값은 판정 전에 채워 넣는다(judge-zone). */
export interface UseFacts {
  areaSqm: number
  siteAreaSqm: number
  floors: number
  /** 성장관리계획이나 지구단위계획이 수립된 지역인지 */
  hasPlan: boolean
}

export interface UseOutcome {
  verdict: UseVerdict
  /** 확인할 조건에 해당할 때만 달라지는 결과 */
  exceptions: {when: string; verdict: '적합' | '부적합'}[]
  /** 조례가 허용하거나 금지하기 전에 시행령이 붙인 조건 */
  conditions: string[]
  /** 근거가 된 목의 위치 */
  positions: string[]
}

/** 단지형 연립주택·다세대주택(별표 4) */
const CLUSTER_PARTS: readonly UsePart[] = ['2.나', '2.다']
const CLUSTER_CONDITION =
  '단지형 연립주택·단지형 다세대주택으로서 별표가 정한 방법으로 센 층수가 5층 이하인 경우'

/** 이 층수를 넘으면 필로티 층을 빼도 단지형 주택의 5층 이하가 될 수 없다 */
const CLUSTER_MAX_FLOORS = 6

const covers = ({uses, except = []}: ItemRulePart, part: UsePart): boolean =>
  uses.some((code) => code === '*' || partsOf(code).includes(part)) &&
  !except.some((code) => partsOf(code).includes(part))

const meetsFacts = (rule: ItemRulePart, facts: UseFacts): boolean => {
  const {areaBelow, areaAtMost, areaFrom, siteBelow, floorsFrom, withoutPlan} =
    rule
  const {areaSqm, siteAreaSqm, floors, hasPlan} = facts
  return (
    (areaBelow === undefined || areaSqm < areaBelow) &&
    (areaAtMost === undefined || areaSqm <= areaAtMost) &&
    (areaFrom === undefined || areaSqm >= areaFrom) &&
    (siteBelow === undefined || siteAreaSqm < siteBelow) &&
    (floorsFrom === undefined || floors >= floorsFrom) &&
    (!withoutPlan || !hasPlan)
  )
}

interface Match {
  position: string
  /** 화면을 보는 사람이 확인할 조건 */
  when: string[]
}

const matchItem = (item: ReadItem, part: UsePart, facts: UseFacts): Match[] => {
  const {position, parts, header} = item
  const {maxFloors, clusterHousing, when: headerWhen} = header
  const isTooTall = maxFloors !== undefined && facts.floors > maxFloors
  const mayBeCluster =
    !!clusterHousing &&
    CLUSTER_PARTS.includes(part) &&
    facts.floors <= CLUSTER_MAX_FLOORS
  if (isTooTall && !mayBeCluster) return []
  return parts
    .filter((rule) => covers(rule, part) && meetsFacts(rule, facts))
    .map(({when}) => ({
      position,
      when: [
        when,
        headerWhen,
        isTooTall ? CLUSTER_CONDITION : undefined,
      ].filter((text) => text !== undefined),
    }))
}

export const judgeUse = (
  annex: ReadAnnex,
  part: UsePart,
  facts: UseFacts,
): UseOutcome => {
  const {isAllowList, items, unread} = annex
  const changed = unread.filter(
    ({classes}) => classes.length === 0 || classes.includes(classOf(part)),
  )
  if (changed.length > 0) {
    return {
      verdict: '재확인',
      exceptions: [],
      conditions: [],
      positions: changed.map(({position}) => position),
    }
  }
  const matchesIn = (tier: ReadItem['tier']) =>
    items
      .filter((item) => item.tier === tier)
      .flatMap((item) => matchItem(item, part, facts))
  const listed = isAllowList ? '적합' : '부적합'
  const decree = matchesIn('시행령')
  const certain = decree.filter(({when}) => when.length === 0)
  if (certain.length > 0) {
    return {
      verdict: listed,
      exceptions: [],
      conditions: [],
      positions: certain.map(({position}) => position),
    }
  }
  const ordinance = matchesIn('조례')
  const isUnlistedNewUse =
    ordinance.length === 0 && isAllowList && NEW_USE_PARTS.includes(part)
  const unlisted = isAllowList ? '부적합' : '적합'
  // 조건 없이 맡긴 목이 하나라도 있으면 다른 목의 조건을 따지지 않아도 조례를 봐야 한다.
  const isUnconditional = ordinance.some(({when}) => when.length === 0)
  return {
    verdict: ordinance.length > 0 || isUnlistedNewUse ? '조례' : unlisted,
    exceptions: decree.map(({when}) => ({
      when: when.join(' / '),
      verdict: listed,
    })),
    conditions: isUnconditional
      ? []
      : ordinance.map(({when}) => when.join(' / ')),
    positions: [...decree, ...ordinance].map(({position}) => position),
  }
}
