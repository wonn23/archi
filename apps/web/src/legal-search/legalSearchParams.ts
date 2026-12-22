export type LegalSearchScope = 'LAW_NAME' | 'BODY'
export type LegalSearchTab = 'laws' | 'ordinances' | 'interpretations'

/** 검색 화면의 상태. 주소에 담아 새로고침하거나 뒤로 가도 그대로 보이게 한다. */
export interface LegalSearchState {
  keyword: string
  searchScope: LegalSearchScope
  tab: LegalSearchTab
  page: number
  /** 시행예정 법령도 찾는지 */
  includesUpcoming: boolean
}

const TABS: readonly LegalSearchTab[] = [
  'laws',
  'ordinances',
  'interpretations',
]

/** 주소의 쿼리 문자열에서 검색 상태를 읽는다. 모르는 값은 기본값으로 본다. */
export const readSearchState = (params: URLSearchParams): LegalSearchState => {
  const page = Number(params.get('page'))
  return {
    keyword: params.get('q')?.trim() ?? '',
    searchScope: params.get('scope') === 'body' ? 'BODY' : 'LAW_NAME',
    tab: TABS.find((tab) => tab === params.get('tab')) ?? 'laws',
    page: Number.isInteger(page) && page > 0 ? page : 1,
    includesUpcoming: params.get('upcoming') === '1',
  }
}

/** 검색 상태를 쿼리 문자열로 바꾼다. 기본값은 적지 않는다. */
export const writeSearchState = (state: LegalSearchState): URLSearchParams => {
  const {keyword, searchScope, tab, page, includesUpcoming} = state
  const params = new URLSearchParams()
  if (keyword) params.set('q', keyword)
  if (searchScope === 'BODY') params.set('scope', 'body')
  if (tab !== 'laws') params.set('tab', tab)
  if (page > 1) params.set('page', String(page))
  if (includesUpcoming) params.set('upcoming', '1')
  return params
}
