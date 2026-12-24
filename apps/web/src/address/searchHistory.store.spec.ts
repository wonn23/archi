import {beforeEach, describe, expect, it, vi} from 'vitest'
import type {Address} from '@archi/types'

// 테스트 환경에는 localStorage가 없어 메모리로 대신한다. 저장소는 모듈을 읽을 때 localStorage를 찾는다.
vi.hoisted(() => {
  const items = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => items.set(key, value),
    removeItem: (key: string) => items.delete(key),
  })
})

const {useSearchHistoryStore} = await import('./searchHistory.store')

const address = (id: string) => ({id, roadAddress: `예시로 ${id}`}) as Address
const ids = () =>
  useSearchHistoryStore.getState().addresses.map((item) => item.id)

describe('최근 조회한 주소', () => {
  beforeEach(() => useSearchHistoryStore.getState().clearAddresses())

  it('최신 주소부터 다섯 개만 남긴다', () => {
    const {addAddress} = useSearchHistoryStore.getState()
    ;['1', '2', '3', '4', '5', '6'].forEach((id) => addAddress(address(id)))
    expect(ids()).toEqual(['6', '5', '4', '3', '2'])
  })

  it('같은 주소를 다시 조회하면 맨 위로 올리고, 하나씩 지울 수 있다', () => {
    const {addAddress, removeAddress} = useSearchHistoryStore.getState()
    ;['1', '2', '1'].forEach((id) => addAddress(address(id)))
    expect(ids()).toEqual(['1', '2'])
    removeAddress('1')
    expect(ids()).toEqual(['2'])
  })
})
