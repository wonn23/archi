import {describe, expect, it} from 'vitest'
import {JusoError, KeywordError} from '@/common/errors/address.error'
import {parse, toPnu} from './juso'

const ITEM = {admCd: '1121510500', mtYn: '0', lnbrMnnm: '870', lnbrSlno: '0'}

describe('toPnu', () => {
  it('대지 번지를 PNU로 바꾼다', () => {
    expect(toPnu(ITEM)).toBe('1121510500108700000')
  })

  it('산 번지와 부번을 반영한다', () => {
    expect(toPnu({...ITEM, mtYn: '1', lnbrMnnm: '12', lnbrSlno: '3'})).toBe('1121510500200120003')
  })
})

describe('parse', () => {
  it.each([
    ['E0001', JusoError],
    ['E0006', KeywordError],
  ])('오류 코드 %s를 구분한다', (code, error) => {
    expect(() => parse({common: {errorCode: code, errorMessage: 'x'}, juso: null})).toThrow(error)
  })
})
