import {describe, expect, it} from 'vitest'
import {insertAt, mergeRanks} from './merge-ranks'

const toItems = (keys: string) => keys.split('').map((key) => ({key}))
const toKeys = (items: {key: string}[]) => items.map(({key}) => key).join('')

describe('mergeRanks', () => {
  it('비중이 작으면 첫 순위를 따르고, 크면 둘째 순위를 따른다', () => {
    const first = toItems('abc')
    const second = toItems('xyz')

    expect(toKeys(mergeRanks(first, second, 0.2))).toBe('abcxyz')
    expect(toKeys(mergeRanks(first, second, 2))).toBe('xyzabc')
  })

  it('두 순위에 모두 있는 것은 한 번만 넣고 앞으로 올린다', () => {
    expect(toKeys(mergeRanks(toItems('abc'), toItems('cd'), 1))).toBe('cabd')
  })

  it('한쪽이 비어도 다른 쪽 순위를 그대로 준다', () => {
    expect(toKeys(mergeRanks(toItems('ab'), [], 1))).toBe('ab')
    expect(toKeys(mergeRanks([], toItems('ab'), 0.2))).toBe('ab')
  })
})

describe('insertAt', () => {
  it('정해진 자리에 끼워 넣고, 자리보다 많으면 남은 것은 두던 자리에 둔다', () => {
    const ranked = toItems('abcdefz')

    expect(toKeys(insertAt(ranked, toItems('xzf'), [2, 4]))).toBe('abxczdef')
  })

  it('이미 그보다 앞에 있으면 옮기지 않는다', () => {
    expect(toKeys(insertAt(toItems('abcd'), toItems('a'), [2]))).toBe('abcd')
  })

  it('목록이 짧으면 끝에 붙인다', () => {
    expect(toKeys(insertAt(toItems('a'), toItems('x'), [2]))).toBe('ax')
  })
})
