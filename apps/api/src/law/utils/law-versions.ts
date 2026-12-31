import {isAbolished} from '@/common/constants/revision-types'
import {LawNotFoundError} from '@/common/errors/law.error'
import {groupBy, maxBy, partition, uniqBy} from 'lodash'
import {toContentHash} from './content-hash'

// 연혁 목록에서 찾는 법과 본문을 받을 버전과 '전체' 자리의 글을 정하는 순수 함수

/** law_version에 넣을 연혁 한 건. 날짜는 YYYY-MM-DD */
export interface VersionItem {
  serialNo: string
  name: string
  promulgationNo: string
  promulgatedDate: string
  effectiveDate: string
  revisionType: string
}

// 시행일을 모르는 옛 버전은 시행일자가 99991231로 온다
const UNKNOWN_DATE = '9999-12-31'

/** 한 법 안에서 버전을 구분하는 값 */
export const versionKey = (
  version: Pick<VersionItem, 'serialNo' | 'effectiveDate'>,
): string => {
  const {serialNo, effectiveDate} = version
  return `${serialNo}|${effectiveDate}`
}

const promulgationOrder = (version: VersionItem): string =>
  `${version.promulgatedDate}|${version.effectiveDate}`

/** 이름으로 찾은 연혁 한 건. 이름이 비슷한 다른 법의 연혁도 섞여 온다 */
export interface HistoryItem extends VersionItem {
  officialId: string
  /** 지자체나 소관부처. 이름이 같은 법을 구분할 때 보여 준다 */
  organization: string
}

/**
 * 연혁 목록에서 이름이 정확히 같은 법 하나의 연혁을 고른다. 폐지된 법은 같은 이름의 살아 있는 법이 없을 때만 고른다.
 * 최신 목록은 폐지된 법을 빼고 주므로, 폐지된 것을 알려면 전체 연혁에서 골라야 한다
 */
export const pickHistory = (
  items: HistoryItem[],
  name: string,
  officialId?: string,
): HistoryItem[] => {
  const histories = Object.values(groupBy(items, 'officialId')).filter(
    (history) =>
      history.some((item) => item.name === name) &&
      (!officialId || history[0]!.officialId === officialId),
  )
  const [abolished, alive] = partition(histories, (history) =>
    isAbolished(maxBy(history, promulgationOrder)!.revisionType),
  )
  const found = alive.length > 0 ? alive : abolished
  const [history] = found
  LawNotFoundError.assert(history, `이름이 같은 법이 없습니다: ${name}`)
  const choices = found
    .map(([item]) => `${item!.organization} ${item!.officialId}`)
    .join(', ')
  LawNotFoundError.assert(
    found.length === 1,
    `이름이 같은 법이 여럿입니다. "이름@번호"로 적으세요: ${choices}`,
  )
  return history
}

/** 저장할 때 쓰는 값만 남긴다 */
export const toVersionItem = (item: VersionItem): VersionItem => {
  const {serialNo, name, promulgationNo, promulgatedDate} = item
  const {effectiveDate, revisionType} = item
  return {
    serialNo,
    name,
    promulgationNo,
    promulgatedDate,
    effectiveDate,
    revisionType,
  }
}

/**
 * 저장할 버전. 오늘 시행 중인 버전, 시행 예정인 버전, 그리고 시행 중인 버전보다 나중에 공포됐지만 먼저 시행된 버전이다.
 * 마지막 것은 두 공포본의 개정을 함께 봐야 지금 효력 있는 글을 알 수 있어 받는다(김천시 건축 조례).
 *
 * 같은 날 공포되어 같은 날 시행된 개정이 둘이면 latestSerialNos(최신공포본)에 든 것을 고른다. 두 개정이 모두 들어간 글은
 * 그쪽인데 공포번호가 더 작기도 하다(고령군 건축 조례 제2483호와 제2487호). 거기에도 없으면 공포번호가 큰 것이다.
 */
export const selectVersions = <T extends VersionItem>(
  versions: T[],
  today: string,
  latestSerialNos: string[] = [],
): T[] => {
  const known = versions.filter(
    ({effectiveDate}) => effectiveDate !== UNKNOWN_DATE,
  )
  const inForce = maxBy(
    known.filter(({effectiveDate}) => effectiveDate <= today),
    (version) => {
      const {effectiveDate, promulgatedDate, promulgationNo, serialNo} = version
      const isLatest = latestSerialNos.includes(serialNo)
      return [
        effectiveDate,
        promulgatedDate,
        isLatest ? '1' : '0',
        promulgationNo.padStart(12, '0'),
      ].join('|')
    },
  )
  return known.filter((version) => {
    const {effectiveDate, promulgatedDate} = version
    const isUpcoming = effectiveDate > today
    const isPromulgatedLater =
      inForce !== undefined && promulgatedDate > inForce.promulgatedDate
    return version === inForce || isUpcoming || isPromulgatedLater
  })
}

/**
 * '전체' 자리에 넣을 글의 해시. 이름이 바뀌거나 전부개정됐을 때만 달라진다.
 * 그래서 법 이름만 가리키는 연결은 보통의 개정에서 같은 글을 계속 가리킨다.
 */
export const toWholeTextHash = (
  version: VersionItem,
  history: VersionItem[],
): string => {
  const base = maxBy(
    history.filter(
      (item) =>
        /제정|전부개정/.test(item.revisionType) &&
        promulgationOrder(item) <= promulgationOrder(version),
    ),
    promulgationOrder,
  )
  return toContentHash(`${version.name}\n${base?.serialNo ?? ''}`)
}

/** 기준일에 시행 중인 버전. 아직 시행 전인 법이면 첫 버전 */
export const versionInForce = <T extends VersionItem>(
  versions: readonly T[],
  today: string,
): T | undefined => {
  const inForce = maxBy(
    versions.filter(({effectiveDate}) => effectiveDate <= today),
    ({effectiveDate, promulgatedDate}) => `${effectiveDate}|${promulgatedDate}`,
  )
  return inForce ?? versions[0]
}

/** 기준일에 쓰는 이름. 시행 예정인 버전에서 이름이 바뀌어도 시행 전에는 지금 이름이다 */
export const nameInForce = (
  versions: readonly VersionItem[],
  today: string,
): string | undefined => versionInForce(versions, today)?.name

/** 연혁에서 마지막으로 공포된 것이 폐지면 그 버전. 시행일을 모르는 옛 버전이 있어 공포일로 찾는다 */
export const findAbolition = <T extends VersionItem>(
  history: readonly T[],
): T | undefined => {
  const last = maxBy(history, promulgationOrder)
  return last && isAbolished(last.revisionType) ? last : undefined
}

/**
 * 저장해 둔 시행 예정 버전 가운데 법제처 목록에 더는 없는 것. 같은 공포본의 시행일만 바뀐 것이 분명하면 moved에 새 시행일을,
 * 어느 것이 바뀐 것인지 알 수 없으면 unresolved에 담는다. 한 공포본의 시행일이 여럿일 수 있어, 이미 시행된 버전까지 모두 받는다.
 */
export const findMovedVersions = <
  T extends Pick<VersionItem, 'serialNo' | 'effectiveDate'> & {id: string},
>(
  saved: readonly T[],
  listed: readonly VersionItem[],
  today: string,
): {moved: {id: string; effectiveDate: string}[]; unresolved: T[]} => {
  const listedKeys = new Set(listed.map(versionKey))
  const savedKeys = new Set(saved.map(versionKey))
  const missing = saved.filter((version) => {
    const isUpcoming = version.effectiveDate > today
    return isUpcoming && !listedKeys.has(versionKey(version))
  })
  const added = uniqBy(listed, versionKey).filter(
    (version) => !savedKeys.has(versionKey(version)),
  )
  const [moved, unresolved] = partition(missing, ({serialNo}) => {
    const isOnlyMissing =
      missing.filter((item) => item.serialNo === serialNo).length === 1
    const isOnlyAdded =
      added.filter((item) => item.serialNo === serialNo).length === 1
    return isOnlyMissing && isOnlyAdded
  })
  return {
    moved: moved.map(({id, serialNo}) => {
      const {effectiveDate} = added.find((item) => item.serialNo === serialNo)!
      return {id, effectiveDate}
    }),
    unresolved,
  }
}
