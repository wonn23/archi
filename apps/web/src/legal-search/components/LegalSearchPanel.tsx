import {legalDbEnabled} from '@/lib/legalDb'
import {defaultDatabase} from '@/legal-search/legalSearchParams'
import {SearchOutlined} from '@ant-design/icons'
import type {
  InterpretationSummary,
  LawSummary,
  OrdinanceSummary,
} from '@archi/types'
import {Button, Checkbox, Empty, Form, Input, Segmented, Tabs} from 'antd'
import DatabaseSearch from './DatabaseSearch'
import {useEffect, useRef} from 'react'
import {
  useInterpretationsQuery,
  useLawsQuery,
  useOrdinancesQuery,
} from '@/legal-search/legalSearch.queries'
import type {
  LegalSearchScope,
  LegalSearchState,
  LegalSearchTab,
} from '@/legal-search/legalSearchParams'
import SearchResultList, {type SearchResultRow} from './SearchResultList'

interface LegalSearchPanelProps {
  context?: LegalSearchState['database']
  state: LegalSearchState
  onChange: (state: LegalSearchState) => void
}

const SCOPES: {value: LegalSearchScope; label: string}[] = [
  {value: 'LAW_NAME', label: '이름'},
  {value: 'BODY', label: '본문'},
]

const RECOMMENDATIONS = ['건폐율', '부설주차장', '일조']

const toLawRow = (law: LawSummary): SearchResultRow => {
  const {
    lawSerialNo,
    effectiveDate,
    status,
    name,
    sourceUrl,
    kindName,
    ministryName,
    revisionType,
  } = law
  return {
    key: `${lawSerialNo}-${effectiveDate}`,
    url: sourceUrl,
    title: name,
    tag: status === '현행' ? undefined : status,
    details: [kindName, ministryName, `시행 ${effectiveDate}`, revisionType],
  }
}

const toOrdinanceRow = (ordinance: OrdinanceSummary): SearchResultRow => {
  const {
    ordinanceSerialNo,
    name,
    sourceUrl,
    kindName,
    localGovernmentName,
    effectiveDate,
    revisionType,
  } = ordinance
  return {
    key: ordinanceSerialNo,
    url: sourceUrl,
    title: name,
    details: [
      kindName,
      localGovernmentName,
      `시행 ${effectiveDate}`,
      revisionType,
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

const tabLabel = (name: string, count?: number) => (
  <span>
    {name}
    {count !== undefined && (
      <span className='legal-tab-count caption'>
        {' '}
        {count.toLocaleString('ko-KR')}
      </span>
    )}
  </span>
)

const ProviderSearch = ({state, onChange}: LegalSearchPanelProps) => {
  const {keyword, searchScope, tab, page, includesUpcoming} = state
  const [form] = Form.useForm<{keyword: string}>()
  const panel = useRef<HTMLDivElement>(null)
  // 탭과 범위를 바꿔도 작성 중인 검색어는 보존한다.
  useEffect(() => {
    form.setFieldValue('keyword', keyword)
  }, [form, keyword])

  const update = (changes: Partial<LegalSearchState>) =>
    onChange({...state, page: 1, ...changes})

  const search = (value: string, scope = searchScope) => {
    const term = value.trim()
    form.setFieldValue('keyword', term)
    update({keyword: term, searchScope: scope})
  }

  // 탭별 건수는 함께 조회하고, 선택한 탭에만 현재 쪽 번호를 적용한다.
  const queryOf = (target: LegalSearchTab) => ({
    keyword,
    searchScope,
    currentPage: tab === target ? page : 1,
  })
  const laws = useLawsQuery({...queryOf('laws'), includesUpcoming})
  const ordinances = useOrdinancesQuery(queryOf('ordinances'))
  const interpretations = useInterpretationsQuery(queryOf('interpretations'))
  const listProps = {
    keyword,
    searchScope,
    page,
    onPageChange: (next: number) => {
      update({page: next})
      panel.current?.focus({preventScroll: true})
      panel.current?.scrollIntoView({block: 'start'})
    },
    onSearchBody:
      searchScope === 'LAW_NAME'
        ? () => update({searchScope: 'BODY'})
        : undefined,
  }

  const empty = (
    <Empty
      className='py-8'
      image={Empty.PRESENTED_IMAGE_SIMPLE}
      description='검색어를 입력하거나 추천 검색어를 선택하세요.'
    />
  )
  return (
    <div ref={panel} tabIndex={-1} className='legal-search min-w-0 scroll-mt-6'>
      <Form
        form={form}
        role='search'
        aria-label='법규 검색'
        initialValues={{keyword}}
        className='flex flex-wrap items-center gap-2'
        onFinish={({keyword: value}) => search(value)}
      >
        <Segmented
          block
          aria-label='검색 범위'
          size='large'
          options={SCOPES}
          value={searchScope}
          className='legal-scope'
          onChange={(value) => update({searchScope: value})}
        />
        <div className='flex min-w-0 flex-1 items-center gap-2'>
          <Form.Item name='keyword' noStyle>
            <Input
              size='large'
              allowClear
              className='legal-input min-w-0 flex-1'
              aria-label='법규 검색어'
              placeholder={
                searchScope === 'BODY' ? '조문 내용 입력' : '법령명·안건명 입력'
              }
              prefix={
                <SearchOutlined aria-hidden='true' className='secondary' />
              }
              onClear={() => update({keyword: ''})}
            />
          </Form.Item>
          <Button type='primary' size='large' htmlType='submit'>
            검색
          </Button>
        </div>
      </Form>
      <div className='mt-2 flex flex-wrap items-center gap-x-3'>
        <span className='secondary'>추천 검색어</span>
        {RECOMMENDATIONS.map((term) => (
          <Button
            key={term}
            type='link'
            className='px-0 max-[481px]:min-h-11'
            onClick={() => search(term, 'BODY')}
          >
            {term}
          </Button>
        ))}
      </div>
      <Tabs
        className='mt-2'
        activeKey={tab}
        tabBarGutter={20}
        onChange={(key) => update({tab: key as LegalSearchTab})}
        items={[
          {
            key: 'laws',
            label: tabLabel('법령', laws.data?.totalCount),
            children: keyword ? (
              <SearchResultList
                name='법령'
                query={laws}
                toRow={toLawRow}
                {...listProps}
                filter={
                  <Checkbox
                    className='max-[481px]:min-h-11 max-[481px]:items-center'
                    checked={includesUpcoming}
                    onChange={({target}) =>
                      update({includesUpcoming: target.checked})
                    }
                  >
                    시행예정 법령 포함
                  </Checkbox>
                }
              />
            ) : (
              empty
            ),
          },
          {
            key: 'ordinances',
            label: tabLabel('자치법규', ordinances.data?.totalCount),
            children: keyword ? (
              <SearchResultList
                name='자치법규'
                query={ordinances}
                toRow={toOrdinanceRow}
                {...listProps}
              />
            ) : (
              empty
            ),
          },
          {
            key: 'interpretations',
            label: tabLabel('법령해석례', interpretations.data?.totalCount),
            children: keyword ? (
              <SearchResultList
                name='법령해석례'
                query={interpretations}
                toRow={toInterpretationRow}
                {...listProps}
              />
            ) : (
              empty
            ),
          },
        ]}
      />
    </div>
  )
}

const LegalSearchPanel = ({
  state,
  onChange,
  context,
}: LegalSearchPanelProps) => {
  const {database, keyword} = state
  if (!legalDbEnabled) {
    return database ? (
      <div role='status'>
        DB 검색을 사용할 수 없습니다.{' '}
        <Button
          onClick={() => onChange({...state, database: undefined, page: 1})}
        >
          기존 검색으로 돌아가기
        </Button>
      </div>
    ) : (
      <ProviderSearch state={state} onChange={onChange} />
    )
  }
  return (
    <div className='grid min-w-0 gap-4'>
      <Segmented
        aria-label='검색 방식'
        value={database ? 'db' : 'provider'}
        options={[
          {value: 'provider', label: '기존 검색'},
          {value: 'db', label: 'DB 검색'},
        ]}
        onChange={(value) =>
          onChange({
            ...state,
            page: 1,
            database:
              value === 'db' ? (context ?? defaultDatabase()) : undefined,
          })
        }
      />
      {database ? (
        <DatabaseSearch
          key={JSON.stringify([keyword, database])}
          keyword={keyword}
          conditions={database}
          onSearch={(keyword, database) =>
            onChange({...state, keyword, database, page: 1})
          }
          onReturn={() => onChange({...state, database: undefined, page: 1})}
        />
      ) : (
        <ProviderSearch state={state} onChange={onChange} />
      )}
    </div>
  )
}

export default LegalSearchPanel
