import {describe, expect, it} from 'vitest'
import {isAbolished, REVISION_TYPES} from './revision-types'

describe('isAbolished', () => {
  it('폐지·일괄폐지·타법폐지만 폐지이고, 폐지제정은 새로 제정한 것이라 아니다', () => {
    expect(Object.values(REVISION_TYPES).filter(isAbolished)).toEqual([
      '폐지',
      '일괄폐지',
      '타법폐지',
    ])
    expect(isAbolished('폐지제정')).toBe(false)
  })
})
