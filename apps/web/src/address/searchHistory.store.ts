import _ from 'lodash'
import {create} from 'zustand'
import {persist} from 'zustand/middleware'

const MAX_HISTORY = 5
export const SEARCH_HISTORY_KEY = 'address-search-history'

interface SearchHistoryState {
  /** 최근 대지 검색어. 앞이 최신이다. */
  keywords: string[]
  addKeyword: (keyword: string) => void
  removeKeyword: (keyword: string) => void
  clearKeywords: () => void
}

/** 대지 검색 기록. localStorage에 저장해 새로고침 뒤에도 남는다. */
export const useSearchHistoryStore = create<SearchHistoryState>()(
  persist(
    (set) => ({
      keywords: [],
      addKeyword: (keyword) =>
        set(({keywords}) => ({
          keywords: _.take(_.uniq([keyword, ...keywords]), MAX_HISTORY),
        })),
      removeKeyword: (keyword) =>
        set(({keywords}) => ({keywords: _.without(keywords, keyword)})),
      clearKeywords: () => set({keywords: []}),
    }),
    {name: SEARCH_HISTORY_KEY},
  ),
)
