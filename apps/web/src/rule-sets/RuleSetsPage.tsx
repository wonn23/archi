import type {RuleSetSummary} from '@archi/types'
import {ReloadOutlined} from '@ant-design/icons'
import {Button, Input, Select, Spin} from 'antd'
import {uniq} from 'lodash'
import {useMemo, useRef, useLayoutEffect} from 'react'
import {Navigate, useLocation, useSearchParams} from 'react-router'
import {ruleSetDetailPath} from '@/admin/adminRoutes'
import AdminListState from '@/admin/AdminListState'
import RuleSetsTable from './components/RuleSetsTable'
import {
  ruleSetFields,
  ruleSetStates,
  ruleSetLabel,
  type RuleSetFilters,
} from './ruleSetFilters'
import ArchiAlert from '@/components/ArchiAlert'
import {filterSources} from './sourceGroups'
import {useSourceGroups, useRuleSetsQuery} from './ruleSets.queries'

const normalize = (text: string) => text.replace(/\s/g, '')

const RuleSetList = ({ruleSets}: {ruleSets: RuleSetSummary[]}) => {
  const {groups, loading, failed, retry} = useSourceGroups(ruleSets)
  const heading = useRef<HTMLHeadingElement>(null)
  const [params, setParams] = useSearchParams()
  const {key} = useLocation()
  const filters = useMemo(
    () =>
      Object.fromEntries(
        ruleSetFields.map(({key}) => [key, params.getAll(key)]),
      ),
    [params],
  )
  const size = Number(params.get('size'))
  const pageSize = [20, 50, 100, 200].includes(size) ? size : 50
  const returnKey = `rule-set-return-${key}`
  useLayoutEffect(() => {
    const id = sessionStorage.getItem(returnKey)
    if (!id || loading) return
    sessionStorage.removeItem(returnKey)
    const target =
      document.getElementById(`review-link-${id}`) ?? heading.current
    target?.focus({preventScroll: true})
    target?.scrollIntoView({block: 'center'})
  }, [returnKey, loading])
  const choices = useMemo(
    () =>
      ruleSetFields.map(({key, label}) => ({
        key,
        label,
        options: uniq(
          ruleSets.flatMap((ruleSet) =>
            key === 'status' ? ruleSetStates(ruleSet) : [ruleSet[key]],
          ),
        )
          .sort((a, b) => a.localeCompare(b, 'ko'))
          .map((value) => ({value, label: ruleSetLabel(value)})),
      })),
    [ruleSets],
  )
  const search = params.get('source') ?? ''
  const filtered = filterSources(groups, filters, search)
  const lastPage = Math.max(1, Math.ceil(filtered.length / pageSize))
  const requested = Number(params.get('page'))
  const page = Number.isSafeInteger(requested)
    ? Math.max(1, Math.min(requested, lastPage))
    : 1
  const update = (
    next: RuleSetFilters,
    nextPage = 1,
    nextSize = pageSize,
    term = search,
  ) => {
    const query = new URLSearchParams()
    for (const {key} of ruleSetFields)
      for (const value of next[key] ?? []) query.append(key, value)
    if (term) query.set('source', term)
    if (nextPage > 1) query.set('page', String(nextPage))
    if (nextSize !== 50) query.set('size', String(nextSize))
    setParams(query, {replace: true})
  }
  const parts = filtered.flatMap((group) => group.parts)
  const checkedCount = parts.reduce(
    (sum, {reviewCounts}) => sum + (reviewCounts?.확인 ?? 0),
    0,
  )
  const hasCounts = parts.some(({reviewCounts}) => reviewCounts)
  const checkedSets = uniq(
    parts.filter(({status}) => status === '확인').map((item) => item.id),
  )
  return (
    <section
      className='surface flex min-w-0 flex-col gap-4 p-3 min-[841px]:p-4 min-[1021px]:p-6'
      aria-labelledby='rule-sets-title'
    >
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h2
          ref={heading}
          tabIndex={-1}
          id='rule-sets-title'
          className='section-title strong m-0 scroll-mt-6'
        >
          조례·법령{' '}
          <span className='accent' aria-live='polite'>
            {loading
              ? '집계 중'
              : filtered.length.toLocaleString('ko-KR') + '개'}
          </span>{' '}
          <span className='secondary regular'>
            {!loading &&
              (hasCounts
                ? `개별 확인 ${checkedCount.toLocaleString('ko-KR')}건`
                : `확인 ${checkedSets.length.toLocaleString('ko-KR')}개`)}
          </span>
        </h2>
        <Button
          type='text'
          className='max-[841px]:min-h-11'
          icon={<ReloadOutlined aria-hidden='true' />}
          onClick={() => update({}, 1, pageSize, '')}
        >
          초기화
        </Button>
      </div>
      <div className='grid grid-cols-1 gap-3 min-[601px]:grid-cols-2 min-[1021px]:grid-cols-4 min-[1021px]:gap-4'>
        <div className='flex min-w-0 flex-col gap-1.5'>
          <label className='secondary strong' htmlFor='source-name'>
            조례·법령명
          </label>
          <Input
            id='source-name'
            className='min-h-11 min-[841px]:min-h-10'
            allowClear
            placeholder='이름으로 검색'
            value={search}
            onChange={(event) =>
              update(filters, 1, pageSize, event.target.value)
            }
          />
        </div>
        {choices.map(({key, label, options}) => (
          <div key={key} className='flex min-w-0 flex-col gap-1.5'>
            <label className='secondary strong' htmlFor={`rule-set-${key}`}>
              {label}
            </label>
            <Select
              id={`rule-set-${key}`}
              mode='multiple'
              allowClear
              showSearch={{
                filterOption: (input, option) =>
                  normalize(option?.label ?? '').includes(normalize(input)),
              }}
              maxTagCount='responsive'
              placeholder='전체'
              value={filters[key] ?? []}
              options={options}
              onChange={(values: string[]) =>
                update({...filters, [key]: values})
              }
              className='rule-select min-h-11 min-[841px]:min-h-10'
            />
          </div>
        ))}
      </div>
      {failed && (
        <ArchiAlert
          type='warning'
          title='일부 규칙의 소속을 확인하지 못했습니다.'
          action={<Button onClick={retry}>다시 조회</Button>}
        />
      )}
      {loading ? (
        <div role='status'>
          <Spin size='small' /> 조례별 규칙을 집계하고 있습니다.
        </div>
      ) : (
        <RuleSetsTable
          groups={filtered}
          page={page}
          pageSize={pageSize}
          onOpen={(id) => sessionStorage.setItem(returnKey, id)}
          onPageChange={(next, size) => {
            update(filters, next, size)
            heading.current?.focus({preventScroll: true})
            heading.current?.scrollIntoView({block: 'start'})
          }}
        />
      )}
    </section>
  )
}

/** 조례와 법령별로 규칙의 검수 현황을 찾는다. */
const RuleSetsPage = () => {
  const query = useRuleSetsQuery()
  const [params] = useSearchParams()
  const resume = params.get('resume')
  if (resume && /^\d+$/.test(resume))
    return <Navigate replace to={ruleSetDetailPath(resume)} />
  return (
    <AdminListState query={query} title='규칙 검수' itemName='규칙'>
      {(ruleSets) => <RuleSetList ruleSets={ruleSets} />}
    </AdminListState>
  )
}

export default RuleSetsPage
