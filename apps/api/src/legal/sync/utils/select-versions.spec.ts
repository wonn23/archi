import type {OrdinanceVersion} from '@/legal/law-open-api/utils/ordinance'
import {describe, expect, it} from 'vitest'
import {
  findAbolished,
  findMovedLawVersions,
  selectOrdinanceVersions,
} from './select-versions'

const TODAY = '2026-12-24'

const version = (
  serialNo: string,
  promulgationDate: string,
  effectiveDate = promulgationDate,
  overrides: Partial<OrdinanceVersion> = {},
) =>
  ({
    serialNo,
    promulgationDate,
    effectiveDate,
    promulgationNo: serialNo,
    revisionType: '일부개정',
    ...overrides,
  }) as OrdinanceVersion

const select = (
  latest: OrdinanceVersion,
  all: OrdinanceVersion[],
  known: OrdinanceVersion,
) =>
  selectOrdinanceVersions({
    latest: [latest],
    all,
    knownSerialNos: new Set([known.serialNo]),
    promulgatedFrom: known.promulgationDate,
    today: TODAY,
  }).map(({serialNo}) => serialNo)

describe('selectOrdinanceVersions', () => {
  const ancient = version('1', '2010-01-01')
  const rule = version('2', '2024-05-17')
  const between = version('3', '2026-01-01')
  const latest = version('4', '2026-12-01', '2027-02-01')

  it('규칙이 가리키는 버전 뒤에 공포된 버전을 모두 고르고 그 앞은 고르지 않는다', () => {
    expect(select(latest, [latest, between, rule, ancient], rule)).toEqual([
      '4',
      '3',
      '2',
    ])
  })

  it('규칙이 시행 전 버전을 가리키면 오늘 시행 중인 앞 버전도 고른다', () => {
    expect(select(latest, [latest, between, rule, ancient], latest)).toEqual([
      '4',
      '3',
    ])
  })

  it('공포일과 시행일이 같은 버전이 여럿이면 공포번호가 가장 큰 것만 고른다', () => {
    const [ninth, tenth] = [
      version('5', '2026-06-01', undefined, {promulgationNo: '9'}),
      version('6', '2026-06-01', undefined, {promulgationNo: '10'}),
    ]
    expect(select(latest, [latest, tenth, ninth, rule], rule)).toEqual([
      '4',
      '6',
      '2',
    ])
  })

  it('같은 날 공포된 것 가운데 최신공포본이나 규칙이 가리키는 버전이 있으면 그것을 고른다', () => {
    const sibling = version('9', '2024-05-17')
    expect(select(rule, [sibling, rule], rule)).toEqual(['2'])
    expect(select(latest, [latest, sibling, rule], rule)).toEqual(['4', '2'])
  })
})

describe('같은 날 공포되고 시행일이 다른 버전', () => {
  it('최신공포본도 시행 중인 버전도 아니어도 고른다', () => {
    const rule = version('1', '2026-05-01')
    const sibling = version('2', '2026-05-01', '2027-01-01')
    const latest = version('3', '2026-10-01', '2027-07-01')
    expect(select(latest, [latest, sibling, rule], rule)).toEqual([
      '3',
      '2',
      '1',
    ])
  })
})

describe('findMovedLawVersions', () => {
  const stored = (id: string, effectiveDate: string, serialNo = '100') => ({
    id,
    serialNo,
    effectiveDate,
    contentFetchedAt: new Date(),
  })
  const listed = (effectiveDate: string, serialNo = '100') => ({
    serialNo,
    effectiveDate,
  })

  it('시행 전에 목록에서 빠진 버전을 같은 일련번호의 새 시행일로 옮긴다', () => {
    expect(
      findMovedLawVersions(
        [stored('1', '2026-01-01'), stored('2', '2027-01-01')],
        [listed('2027-07-01')],
        TODAY,
      ),
    ).toEqual({moved: [{id: '2', effectiveDate: '2027-07-01'}], unresolved: []})
  })

  it('새 시행일이 이미 저장돼 있거나 하나로 정해지지 않으면 옮기지 않고 알린다', () => {
    const old = stored('1', '2027-01-01')
    expect(
      findMovedLawVersions(
        [old, stored('2', '2027-07-01')],
        [listed('2027-07-01')],
        TODAY,
      ),
    ).toEqual({moved: [], unresolved: [old]})
    expect(
      findMovedLawVersions(
        [old],
        [listed('2027-07-01'), listed('2027-09-01')],
        TODAY,
      ),
    ).toEqual({moved: [], unresolved: [old]})
  })
})

describe('findAbolished', () => {
  const abolished = version('2', '2026-12-17', undefined, {
    revisionType: '폐지',
  })

  it('마지막으로 공포된 버전이 폐지일 때만 준다', () => {
    const unknown = version('1', '2006-09-29', '9999-12-31')
    expect(findAbolished([unknown, abolished])).toBe(abolished)
    expect(findAbolished([abolished, version('3', '2027-01-01')])).toBeNull()
    expect(findAbolished([])).toBeNull()
  })
})
