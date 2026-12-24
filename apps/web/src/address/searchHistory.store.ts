import type {Address} from '@archi/types'
import {create} from 'zustand'
import {persist} from 'zustand/middleware'

const MAX_HISTORY = 5

interface SearchHistoryState {
  /** 최근 조회한 주소. 앞이 최신이다. */
  addresses: Address[]
  addAddress: (address: Address) => void
  removeAddress: (id: string) => void
  clearAddresses: () => void
}

/**
 * 최근 조회한 주소. localStorage에 저장해 새로고침 뒤에도 남는다.
 * 주소만 저장하고 규제 정보는 고를 때마다 다시 조회한다.
 */
export const useSearchHistoryStore = create<SearchHistoryState>()(
  persist(
    (set) => ({
      addresses: [],
      addAddress: (address) =>
        set(({addresses}) => ({
          addresses: [
            address,
            ...addresses.filter(({id}) => id !== address.id),
          ].slice(0, MAX_HISTORY),
        })),
      removeAddress: (id) =>
        set(({addresses}) => ({
          addresses: addresses.filter((address) => address.id !== id),
        })),
      clearAddresses: () => set({addresses: []}),
    }),
    {name: 'recent-addresses'},
  ),
)
