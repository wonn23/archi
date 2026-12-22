import type {
  InterpretationSummary,
  LawSummary,
  OrdinanceSummary,
} from '@archi/types'
import {Checkbox, Empty, Input, Segmented, Tabs} from 'antd'
import {useSearchParams} from 'react-router'
import LegalSearchLayout from '@/legal-search/components/LegalSearchLayout'
import SearchResultList, {
  type SearchResultRow,
} from '@/legal-search/components/SearchResultList'
import {
  useInterpretationsQuery,
  useLawsQuery,
  useOrdinancesQuery,
} from '@/legal-search/legalSearch.queries'
import {
  type LegalSearchScope,
  type LegalSearchState,
  type LegalSearchTab,
  readSearchState,
  writeSearchState,
} from '@/legal-search/legalSearchParams'

const SCOPES: {value: LegalSearchScope; label: string}[] = [
  {value: 'LAW_NAME', label: '이름'},
  {value: 'BODY', label: '본문'},
]

const toLawRow = (law: LawSummary): SearchResultRow => {
  const {lawSerialNo, effectiveDate, status, name, sourceUrl} = law
  return {
    key: `${lawSerialNo}-${effectiveDate}`,
    url: sourceUrl,
    title: name,
    tag: status === '현행' ? undefined : status,
    details: [
      law.kindName,
      law.ministryName,
      `시행 ${effectiveDate}`,
      law.revisionType,
    ],
  }
}

const toOrdinanceRow = (ordinance: OrdinanceSummary): SearchResultRow => {
  const {ordinanceSerialNo, name, sourceUrl} = ordinance
  return {
    key: ordinanceSerialNo,
    url: sourceUrl,
    title: name,
    details: [
      ordinance.kindName,
      ordinance.localGovernmentName,
      `시행 ${ordinance.effectiveDate}`,
      ordinance.revisionType,
    ],
  }
}

const toInterpretationRow = (
  interpretation: InterpretationSummary,
): SearchResultRow => {
  const {interpretationId, title, caseNo, responder, repliedDate, sourceUrl} =
    interpretation
  return {
    key: interpretationId,
    url: sourceUrl,
    title,
    details: [
      responder,
      `안건번호 ${caseNo}`,
      repliedDate ? `회신 ${repliedDate}` : '',
    ],
  }
}

/** 법령·자치법규·법령해석례를 검색하는 화면. */
const LegalSearchPage = () => {
  const [params, setParams] = useSearchParams()
  const state = readSearchState(params)
  const {keyword, searchScope, tab, page, includesUpcoming} = state

  // 검색 조건이 바뀌면 첫 쪽부터 다시 본다.
  const update = (changes: Partial<LegalSearchState>) =>
    setParams(writeSearchState({...state, page: 1, ...changes}))

  // 탭마다 건수를 보여 주려고 세 가지를 함께 조회한다. 쪽 번호는 지금 보는 탭에만 쓴다.
  const queryOf = (target: LegalSearchTab) => ({
    keyword,
    searchScope,
    currentPage: tab === target ? page : 1,
  })
  const lawsQuery = useLawsQuery({...queryOf('laws'), includesUpcoming})
  const ordinancesQuery = useOrdinancesQuery(queryOf('ordinances'))
  const interpretationsQuery = useInterpretationsQuery(
    queryOf('interpretations'),
  )

  const labelOf = (name: string, totalCount: number | undefined) =>
    totalCount === undefined ? name : `${name} ${totalCount.toLocaleString()}`
  const listProps = {
    page,
    onPageChange: (next: number) => {
      update({page: next})
      window.scrollTo(0, 0)
    },
    onSearchBody:
      searchScope === 'LAW_NAME'
        ? () => update({searchScope: 'BODY'})
        : undefined,
  }

  return (
    <LegalSearchLayout>
      <div className='flex flex-col gap-4'>
        <div className='flex flex-wrap items-center gap-3'>
          <Segmented
            size='large'
            options={SCOPES}
            value={searchScope}
            onChange={(value) => update({searchScope: value})}
          />
          <div className='min-w-72 flex-1'>
            {/* 주소가 바뀌면(뒤로 가기 등) 입력칸도 그 검색어로 다시 그린다. */}
            <Input.Search
              key={keyword}
              size='large'
              allowClear
              autoFocus
              enterButton='검색'
              aria-label='법규 검색어'
              placeholder='예: 건축법, 강남구 주차장, 층수'
              defaultValue={keyword}
              onSearch={(value, _event, info) => {
                if (info?.source === 'input') update({keyword: value.trim()})
              }}
            />
          </div>
        </div>
        {keyword ? (
          <Tabs
            activeKey={tab}
            onChange={(key) => update({tab: key as LegalSearchTab})}
            items={[
              {
                key: 'laws',
                label: labelOf('법령', lawsQuery.data?.totalCount),
                children: (
                  <div className='flex flex-col gap-3'>
                    <Checkbox
                      checked={includesUpcoming}
                      onChange={({target}) =>
                        update({includesUpcoming: target.checked})
                      }
                    >
                      시행예정 법령 포함
                    </Checkbox>
                    <SearchResultList
                      query={lawsQuery}
                      toRow={toLawRow}
                      {...listProps}
                    />
                  </div>
                ),
              },
              {
                key: 'ordinances',
                label: labelOf('자치법규', ordinancesQuery.data?.totalCount),
                children: (
                  <SearchResultList
                    query={ordinancesQuery}
                    toRow={toOrdinanceRow}
                    {...listProps}
                  />
                ),
              },
              {
                key: 'interpretations',
                label: labelOf(
                  '법령해석례',
                  interpretationsQuery.data?.totalCount,
                ),
                children: (
                  <SearchResultList
                    query={interpretationsQuery}
                    toRow={toInterpretationRow}
                    {...listProps}
                  />
                ),
              },
            ]}
          />
        ) : (
          <Empty
            className='py-16'
            description='법령, 자치법규, 법령해석례를 이름이나 본문으로 찾습니다'
          />
        )}
      </div>
    </LegalSearchLayout>
  )
}

export default LegalSearchPage
