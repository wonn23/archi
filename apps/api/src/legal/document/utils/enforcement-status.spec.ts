import {describe, expect, it} from 'vitest'
import {toEnforcementStatuses} from './enforcement-status'

const version = (
  effectiveDate: string,
  revisionType = '일부개정',
  promulgationDate = effectiveDate,
) => ({effectiveDate, promulgationDate, revisionType})

describe('toEnforcementStatuses', () => {
  it('새 버전은 시행일 전날까지 시행예정이고 당일부터 시행중이다', () => {
    const versions = [version('2024-05-17'), version('2027-02-01')]
    expect(toEnforcementStatuses(versions, '2027-01-31')).toEqual([
      '시행중',
      '시행예정',
    ])
    expect(toEnforcementStatuses(versions, '2027-02-01')).toEqual([
      '시행종료',
      '시행중',
    ])
  })

  it('폐지는 폐지일 전날까지 시행예정이고 당일부터 앞 버전과 함께 시행종료다', () => {
    const versions = [
      version('2024-05-17'),
      version('2027-02-01', '타법폐지', '2026-12-01'),
    ]
    expect(toEnforcementStatuses(versions, '2027-01-31')).toEqual([
      '시행중',
      '시행예정',
    ])
    expect(toEnforcementStatuses(versions, '2027-02-01')).toEqual([
      '시행종료',
      '시행종료',
    ])
  })

  it('폐지된 뒤 다시 제정되면 새로 제정한 버전이 시행중이다', () => {
    const versions = [
      version('2024-05-17'),
      version('2025-01-01', '폐지'),
      version('2026-01-01', '제정'),
      version('2027-01-01', '폐지제정'),
    ]
    expect(toEnforcementStatuses(versions, '2026-12-24')).toEqual([
      '시행종료',
      '시행종료',
      '시행중',
      '시행예정',
    ])
    expect(toEnforcementStatuses(versions, '2027-01-01').at(-1)).toBe('시행중')
  })

  it('시행일이 같으면 나중에 공포된 버전 하나만 시행중이다', () => {
    const versions = [
      version('2026-01-01', '일부개정', '2025-12-26'),
      version('2026-01-01', '일부개정', '2025-11-01'),
    ]
    expect(toEnforcementStatuses(versions, '2026-12-24')).toEqual([
      '시행중',
      '시행종료',
    ])
  })

  it('시행일을 모르는 옛 버전(9999-12-31)은 시행종료다', () => {
    const versions = [
      version('9999-12-31', '일부개정', '1996-01-01'),
      version('2024-05-17'),
    ]
    expect(toEnforcementStatuses(versions, '2026-12-24')).toEqual([
      '시행종료',
      '시행중',
    ])
  })
})
