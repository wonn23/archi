import type {LawVersion} from '@/law/entities/law-version.entity'
import type {Law} from '@/law/entities/law.entity'
import {groupBy, maxBy} from 'lodash'
import {withoutPassedVersions} from './passed-versions'

type VersionDates = Pick<
  LawVersion,
  'lawId' | 'serialNo' | 'promulgationNo' | 'effectiveDate' | 'promulgatedDate'
> & {law: Pick<Law, 'kind' | 'officialId'>}

/** 시행일, 공포일, 일련번호 순으로 늦은 것이 뒤에 오는 값 */
export const orderKey = (version: VersionDates): string => {
  const {effectiveDate, promulgatedDate, serialNo} = version
  return `${effectiveDate}|${promulgatedDate}|${serialNo.padStart(16, '0')}`
}

/** 법마다 기준일에 시행 중인 버전. 기준일까지 시행된 버전이 없는 법은 빠진다. */
export const currentVersions = <T extends VersionDates>(
  versions: readonly T[],
  referenceDate: string,
): Map<string, T> =>
  new Map(
    Object.entries(groupBy(versions, 'lawId')).flatMap(([lawId, items]) => {
      const current = maxBy(
        withoutPassedVersions(items[0]!.law, items, referenceDate).filter(
          ({effectiveDate}) => effectiveDate <= referenceDate,
        ),
        orderKey,
      )
      return current ? [[lawId, current] as const] : []
    }),
  )
