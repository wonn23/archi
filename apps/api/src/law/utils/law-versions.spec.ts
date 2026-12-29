import {describe, expect, it} from 'vitest'
import {
  findAbolition,
  findMovedVersions,
  type HistoryItem,
  nameInForce,
  pickHistory,
  selectVersions,
  toWholeTextHash,
  type VersionItem,
} from './law-versions'

const versionOf = (
  serialNo: string,
  promulgatedDate: string,
  effectiveDate: string,
  revisionType = '일부개정',
): VersionItem => ({
  serialNo,
  name: '김천시 건축 조례',
  promulgationNo: serialNo,
  promulgatedDate,
  effectiveDate,
  revisionType,
})

const selectedOf = (versions: VersionItem[], today: string) =>
  selectVersions(versions, today).map(({serialNo}) => serialNo)

describe('저장할 버전 고르기', () => {
  const old = versionOf('1', '2024-01-01', '2024-01-01', '제정')
  const later = versionOf('2', '2025-11-13', '2026-01-01')
  const sooner = versionOf('3', '2025-12-26', '2025-12-26')

  it('시행 중인 버전과 시행 예정 버전을 고른다', () => {
    expect(selectedOf([old, later], '2025-12-01')).toEqual(['1', '2'])
  })

  it('나중에 공포됐지만 먼저 시행된 버전도 고른다', () => {
    expect(selectedOf([old, later, sooner], '2026-02-01')).toEqual(['2', '3'])
  })

  it('같은 날 공포·시행된 개정이 둘이면 최신공포본을, 모르면 번호가 큰 것을 고른다', () => {
    const first = versionOf('2483', '2023-12-31', '2023-12-31')
    const second = versionOf('2487', '2023-12-31', '2023-12-31')
    const versions = [first, second]
    expect(selectVersions(versions, '2024-02-01', ['2483'])).toEqual([first])
    expect(selectVersions(versions, '2024-02-01')).toEqual([second])
  })

  it('시행일을 모르는 옛 버전은 고르지 않는다', () => {
    const unknown = versionOf('0', '1999-01-01', '9999-12-31')
    expect(selectedOf([unknown, old], '2026-02-01')).toEqual(['1'])
  })
})

describe("'전체' 자리의 해시", () => {
  const first = versionOf('1', '2020-01-01', '2020-01-01', '제정')
  const partial = versionOf('2', '2021-01-01', '2021-01-01')
  const whole = versionOf('3', '2022-01-01', '2022-01-01', '전부개정')
  const history = [first, partial, whole]

  it('일부개정에서는 같고 전부개정이나 이름 변경에서는 달라진다', () => {
    const hash = toWholeTextHash(first, history)
    expect(toWholeTextHash(partial, history)).toBe(hash)
    expect(toWholeTextHash(whole, history)).not.toBe(hash)
    expect(toWholeTextHash({...partial, name: '새 이름'}, history)).not.toBe(
      hash,
    )
  })
})

describe('이름으로 법 하나 고르기', () => {
  const itemOf = (
    officialId: string,
    organization: string,
    revisionType = '제정',
  ): HistoryItem => ({
    ...versionOf(officialId, '2024-01-01', '2024-01-01', revisionType),
    name: '고성군 건축 조례',
    officialId,
    organization,
  })
  const gangwon = itemOf('1', '강원특별자치도 고성군')
  const gyeongnam = itemOf('2', '경상남도 고성군')

  it('이름이 같은 법이 여럿이면 번호를 알려 주고 실패시킨다', () => {
    const items = [gangwon, gyeongnam]
    expect(() => pickHistory(items, '고성군 건축 조례')).toThrow(
      '강원특별자치도 고성군 1, 경상남도 고성군 2',
    )
    expect(pickHistory(items, '고성군 건축 조례', '2')).toEqual([gyeongnam])
  })

  it('이름을 포함할 뿐인 다른 법은 고르지 않는다', () => {
    expect(() => pickHistory([gangwon], '건축 조례')).toThrow('없습니다')
  })

  it('폐지된 법은 살아 있는 법이 없을 때만 고른다', () => {
    const abolished = itemOf('3', '경상남도 고성군', '폐지')
    const name = '고성군 건축 조례'
    expect(pickHistory([abolished, gyeongnam], name)).toEqual([gyeongnam])
    expect(pickHistory([abolished], name)).toEqual([abolished])
  })
})

describe('시행일이 바뀐 버전 찾기', () => {
  const TODAY = '2026-12-29'
  const saved = (serialNo: string, effectiveDate: string) => ({
    id: `${serialNo}-${effectiveDate}`,
    serialNo,
    effectiveDate,
  })

  it('한 공포본의 시행일이 여럿이어도 바뀐 것 하나를 찾는다', () => {
    const found = findMovedVersions(
      [saved('1', '2026-09-08'), saved('1', '2027-03-15')],
      [
        versionOf('1', '2026-09-08', '2026-09-08'),
        versionOf('1', '2026-09-08', '2027-03-09'),
      ],
      TODAY,
    )
    expect(found).toEqual({
      moved: [{id: '1-2027-03-15', effectiveDate: '2027-03-09'}],
      unresolved: [],
    })
  })

  it('목록에서 그냥 빠진 시행 예정 버전은 따로 알리고, 이미 시행된 지난 버전은 두고 본다', () => {
    const gone = saved('2', '2027-05-01')
    const listed = [versionOf('3', '2026-10-01', '2026-10-01')]
    expect(
      findMovedVersions([saved('1', '2025-01-01'), gone], listed, TODAY),
    ).toEqual({moved: [], unresolved: [gone]})
  })
})

describe('지금 이름과 폐지', () => {
  it('시행 예정인 버전에서 이름이 바뀌면 시행 전에는 지금 이름을 쓴다', () => {
    const versions = [
      {...versionOf('2', '2026-12-01', '2027-06-01'), name: '새 이름'},
      versionOf('1', '2025-01-01', '2025-01-01'),
    ]
    expect(nameInForce(versions, '2026-12-29')).toBe('김천시 건축 조례')
    expect(nameInForce(versions, '2027-06-01')).toBe('새 이름')
    expect(nameInForce([], '2027-06-01')).toBeUndefined()
  })

  it('마지막으로 공포된 버전이 폐지일 때만 폐지로 본다', () => {
    const abolition = versionOf('2', '2026-12-24', '2026-12-24', '폐지')
    const first = versionOf('1', '2025-01-01', '9999-12-31')
    expect(findAbolition([abolition, first])).toBe(abolition)
    expect(
      findAbolition([abolition, versionOf('3', '2026-12-28', '2027-01-01')]),
    ).toBeUndefined()
    expect(findAbolition([])).toBeUndefined()
  })
})
