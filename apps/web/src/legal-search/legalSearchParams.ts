export type LegalSearchScope = 'LAW_NAME' | 'BODY'
export type LegalSearchTab = 'laws' | 'ordinances' | 'interpretations'

/** 검색 화면의 상태. 주소에 담아 새로고침하거나 뒤로 가도 그대로 보이게 한다. */
export interface LegalSearchState {
  database?: {asOf: string; jurisdiction: string}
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

export const defaultDatabase = () => ({
  jurisdiction: '',
  asOf: new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Seoul'}).format(
    new Date(),
  ),
})

/** 주소의 쿼리 문자열에서 검색 상태를 읽는다. 모르는 값은 기본값으로 본다. */
export const readSearchState = (
  params: URLSearchParams,
  preferDatabase = false,
): LegalSearchState => {
  const page = Number(params.get('page'))
  const source = params.get('source')
  // DB 도입 전 공유한 검색 링크는 기존 탭·범위·페이지를 그대로 복원한다.
  const legacy = ['tab', 'scope', 'page', 'upcoming', 'q'].some((key) =>
    params.has(key),
  )
  return {
    ...((source === 'db' || (preferDatabase && source === null && !legacy)) && {
      database: {
        asOf:
          params.get('asOf') ?? (preferDatabase ? defaultDatabase().asOf : ''),
        jurisdiction: params.get('area') ?? '',
      },
    }),
    keyword: params.get('q')?.trim() ?? '',
    searchScope: params.get('scope') === 'body' ? 'BODY' : 'LAW_NAME',
    tab: TABS.find((tab) => tab === params.get('tab')) ?? 'laws',
    page: Number.isInteger(page) && page > 0 ? page : 1,
    includesUpcoming: params.get('upcoming') === '1',
  }
}

/** 검색 상태를 쿼리 문자열로 바꾼다. 기본값은 적지 않는다. */
export const writeSearchState = (
  state: LegalSearchState,
  preferDatabase = false,
): URLSearchParams => {
  const {keyword, searchScope, tab, page, includesUpcoming} = state
  const params = new URLSearchParams()
  const {database} = state
  if (database) {
    params.set('source', 'db')
    params.set('asOf', database.asOf)
    if (database.jurisdiction) params.set('area', database.jurisdiction)
  } else if (preferDatabase) params.set('source', 'provider')
  if (keyword) params.set('q', keyword)
  if (searchScope === 'BODY') params.set('scope', 'body')
  if (tab !== 'laws') params.set('tab', tab)
  if (page > 1) params.set('page', String(page))
  if (includesUpcoming) params.set('upcoming', '1')
  return params
}
