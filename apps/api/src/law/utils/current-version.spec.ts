import {describe, expect, it} from 'vitest'
import {currentVersions} from './current-version'

const GIMCHEON = {kind: '자치법규' as const, officialId: '2041406'}

const toVersion = (
  promulgationNo: string,
  promulgatedDate: string,
  effectiveDate: string,
  law: {kind: '자치법규' | '법령'; officialId: string} = GIMCHEON,
) => ({
  lawId: law.officialId,
  law,
  serialNo: promulgationNo,
  promulgationNo,
  promulgatedDate,
  effectiveDate,
})

const NO_1673 = toVersion('1673', '2025-11-13', '2026-01-01')
const NO_1692 = toVersion('1692', '2025-12-26', '2025-12-26')

const currentNo = (versions: ReturnType<typeof toVersion>[], date: string) =>
  [...currentVersions(versions, date).values()].map(
    ({promulgationNo}) => promulgationNo,
  )

describe('currentVersions', () => {
  it('김천시 건축 조례는 시행일이 더 늦은 제1673호가 있어도 제1692호가 시행 중이다', () => {
    expect(currentNo([NO_1692, NO_1673], '2026-12-28')).toEqual(['1692'])
    expect(currentNo([NO_1692, NO_1673], '2026-01-01')).toEqual(['1692'])
  })

  it('제1692호 뒤의 개정이 시행되면 그 버전이 시행 중이다', () => {
    const next = toVersion('1750', '2027-01-20', '2027-02-01')
    const versions = [NO_1692, NO_1673, next]
    expect(currentNo(versions, '2027-01-31')).toEqual(['1692'])
    expect(currentNo(versions, '2027-02-01')).toEqual(['1750'])
  })

  it('제1692호가 없거나 시행 전이면 제1673호를 빼지 않는다', () => {
    expect(currentNo([NO_1673], '2026-12-28')).toEqual(['1673'])
    expect(currentNo([NO_1692, NO_1673], '2025-12-25')).toEqual([])
  })

  it('예산군 군계획 조례는 제3168호의 시행일부터도 제3188호가 시행 중이고, 뒤의 개정이 시행되면 그 버전이다', () => {
    const yesan = {kind: '자치법규' as const, officialId: '2096657'}
    const versions = [
      toVersion('3168', '2026-11-12', '2026-12-31', yesan),
      toVersion('3188', '2026-12-15', '2026-12-15', yesan),
      toVersion('3200', '2027-02-10', '2027-03-01', yesan),
    ]
    expect(currentNo(versions, '2026-12-30')).toEqual(['3188'])
    expect(currentNo(versions, '2026-12-31')).toEqual(['3188'])
    expect(currentNo(versions, '2027-02-28')).toEqual(['3188'])
    expect(currentNo(versions, '2027-03-01')).toEqual(['3200'])
  })

  it.each([
    ['다른 조례', {kind: '자치법규' as const, officialId: '2041407'}],
    ['번호가 같은 법령', {kind: '법령' as const, officialId: '2041406'}],
  ])('%s는 그대로 시행일이 가장 늦은 버전이다', (_name, law) => {
    const versions = [
      toVersion('1692', '2025-12-26', '2025-12-26', law),
      toVersion('1673', '2025-11-13', '2026-01-01', law),
    ]
    expect(currentNo(versions, '2026-12-28')).toEqual(['1673'])
  })
})
