import {isAbolished} from '@/common/constants/revision-types'
import {versionInForce} from '@/legal/document/utils/provision-revision'
import type {LawVersion} from '@/legal/law-open-api/utils/law'
import type {OrdinanceVersion} from '@/legal/law-open-api/utils/ordinance'
import {groupBy, maxBy, uniqBy} from 'lodash'

// 법제처 목록에서 저장할 버전을 고른다. NestJS에 의존하지 않는 순수 함수다

/**
 * 마지막으로 공포된 버전이 폐지면 그 버전, 아니면 null.
 * 시행일을 모르는 옛 버전은 시행일자가 9999-12-31이라 공포일로 마지막 버전을 찾는다.
 */
export const findAbolished = <T extends LawVersion | OrdinanceVersion>(
  versions: readonly T[],
): T | null => {
  const last = maxBy(
    versions,
    ({promulgationDate, effectiveDate}) =>
      `${promulgationDate}|${effectiveDate}`,
  )
  return last && isAbolished(last.revisionType) ? last : null
}

export interface OrdinanceSelection {
  /** 최신공포본. 폐지됐으면 폐지 행 */
  latest: readonly OrdinanceVersion[]
  /** 전체버전 */
  all: readonly OrdinanceVersion[]
  /** 규칙이 가리키거나 이미 저장한 버전의 자치법규일련번호 */
  knownSerialNos: ReadonlySet<string>
  /** 이 날보다 뒤에 공포된 버전을 고른다(YYYY-MM-DD) */
  promulgatedAfter: string
  today: string
}

/**
 * 저장할 조례 버전. 최신공포본, 이미 아는 버전, 그 뒤에 공포된 버전, 오늘 시행 중인 버전이다.
 * 사이의 버전이 빠지면 최신본이 시행 전일 때 옛 버전을 시행 중으로 잘못 본다.
 * 공포일과 시행일이 모두 같은 버전이 여럿이면 어느 것이 시행 중인지 정할 수 없어 마지막 것만 고른다.
 */
export const selectOrdinanceVersions = (
  selection: OrdinanceSelection,
): OrdinanceVersion[] => {
  const {latest, all, knownSerialNos, promulgatedAfter, today} = selection
  const versions = uniqBy([...latest, ...all], 'serialNo')
  const latestSerialNos = new Set(latest.map(({serialNo}) => serialNo))
  const lastOfDays = Object.values(
    groupBy(
      versions,
      ({promulgationDate, effectiveDate}) =>
        `${promulgationDate}|${effectiveDate}`,
    ),
  ).map(
    (items) =>
      items.find(({serialNo}) => latestSerialNos.has(serialNo)) ??
      items.find(({serialNo}) => knownSerialNos.has(serialNo)) ??
      maxBy(items, ({promulgationNo}) => Number(promulgationNo)) ??
      items[0]!,
  )
  const inForce = versionInForce(lastOfDays, today)
  const selected = new Set([
    ...latestSerialNos,
    ...knownSerialNos,
    ...lastOfDays
      .filter(({promulgationDate}) => promulgationDate > promulgatedAfter)
      .map(({serialNo}) => serialNo),
    ...(inForce ? [inForce.serialNo] : []),
  ])
  return versions.filter(({serialNo}) => selected.has(serialNo))
}
