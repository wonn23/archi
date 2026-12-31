import {isSameAnnexNumber} from './annex-number'
import {describe, expect, it} from 'vitest'

describe('isSameAnnexNumber', () => {
  it('"별표 1의 2"와 "별표 1-2"를 같은 번호로 본다', () => {
    expect(isSameAnnexNumber('별표 1-2', '별표 1의 2')).toBe(true)
    expect(isSameAnnexNumber('별표 24의1', '별표 24-1')).toBe(true)
  })

  it('번호가 다르거나 여러 별표를 묶은 자리는 다르게 본다', () => {
    expect(isSameAnnexNumber('별표 1', '별표 1의2')).toBe(false)
    expect(isSameAnnexNumber('별표 1~2', '별표 1의2')).toBe(false)
    expect(isSameAnnexNumber('별표 12', '별표 1-2')).toBe(false)
  })
})
