import {describe, expect, it} from 'vitest'
import {toPnu} from './utils/juso'

const ITEM = {admCd: '1121510500', mtYn: '0', lnbrMnnm: '870', lnbrSlno: '0'}

describe('toPnu', () => {
  it('대지 번지를 PNU로 바꾼다', () => {
    expect(toPnu(ITEM)).toBe('1121510500108700000')
  })

  it('산 번지와 부번을 반영한다', () => {
    expect(toPnu({...ITEM, mtYn: '1', lnbrMnnm: '12', lnbrSlno: '3'})).toBe(
      '1121510500200120003',
    )
  })
})
