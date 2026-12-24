import {describe, expect, it} from 'vitest'
import {withDirection, withTopic} from './korean-particle'

describe('조사', () => {
  it('받침에 맞춰 은·는을 붙인다', () => {
    expect(withTopic('판매시설')).toBe('판매시설은')
    expect(withTopic('아파트')).toBe('아파트는')
  })

  it('받침이 없거나 ㄹ이면 로, 그 밖이면 으로를 붙인다', () => {
    expect(withDirection('아파트')).toBe('아파트로')
    expect(withDirection('판매시설')).toBe('판매시설로')
    expect(withDirection('공동주택')).toBe('공동주택으로')
  })
})
