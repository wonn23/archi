import type {RuleSetSummary} from '@archi/types'
import {ReloadOutlined} from '@ant-design/icons'
import {Button, Select} from 'antd'
import {uniq} from 'lodash'
import {useMemo, useRef, useLayoutEffect} from 'react'
import {Navigate, useLocation, useSearchParams} from 'react-router'
import {ruleSetDetailPath} from '@/admin/adminRoutes'
import AdminListState from '@/admin/AdminListState'
import RuleSetsTable from './components/RuleSetsTable'
import {
  filterRuleSets,
  ruleSetFields,
  ruleSetStates,
  ruleSetLabel,
  type RuleSetFilters,
} from './ruleSetFilters'
import {useRuleSetsQuery} from './ruleSets.queries'

const normalize = (text: string) => text.replace(/\s/g, '')

const RuleSetList = ({ruleSets}: {ruleSets: RuleSetSummary[]}) => {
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
    if (!id) return
    sessionStorage.removeItem(returnKey)
    const target =
      document.getElementById(`review-link-${id}`) ?? heading.current
    target?.focus({preventScroll: true})
    target?.scrollIntoView({block: 'center'})
  }, [returnKey])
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
  const filtered = useMemo(
    () => filterRuleSets(ruleSets, filters),
    [ruleSets, filters],
  )
  const lastPage = Math.max(1, Math.ceil(filtered.length / pageSize))
  const requested = Number(params.get('page'))
  const page = Number.isSafeInteger(requested)
    ? Math.max(1, Math.min(requested, lastPage))
    : 1
  const update = (next: RuleSetFilters, nextPage = 1, nextSize = pageSize) => {
    const query = new URLSearchParams()
    for (const {key} of ruleSetFields)
      for (const value of next[key] ?? []) query.append(key, value)
    if (nextPage > 1) query.set('page', String(nextPage))
    if (nextSize !== 50) query.set('size', String(nextSize))
    setParams(query, {replace: true})
  }
  const checkedCount = filtered.reduce(
    (sum, {reviewCounts}) => sum + (reviewCounts?.확인 ?? 0),
    0,
  )
  const hasCounts = filtered.some(({reviewCounts}) => reviewCounts)
  const checkedSets = filtered.filter(({status}) => status === '확인')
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
          규칙 묶음{' '}
          <span className='accent' aria-live='polite'>
            {filtered.length.toLocaleString('ko-KR')}개
          </span>{' '}
          <span className='secondary regular'>
            {hasCounts
              ? `개별 확인 ${checkedCount.toLocaleString('ko-KR')}건`
              : `확인 ${checkedSets.length.toLocaleString('ko-KR')}개`}
          </span>
        </h2>
        <Button
          type='text'
          className='max-[841px]:min-h-11'
          icon={<ReloadOutlined aria-hidden='true' />}
          onClick={() => update({})}
        >
          초기화
        </Button>
      </div>
      <div className='grid grid-cols-1 gap-3 min-[601px]:grid-cols-3 min-[1021px]:gap-4'>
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
      <RuleSetsTable
        ruleSets={filtered}
        page={page}
        pageSize={pageSize}
        onOpen={(id) => sessionStorage.setItem(returnKey, id)}
        onPageChange={(next, size) => {
          update(filters, next, size)
          heading.current?.focus({preventScroll: true})
          heading.current?.scrollIntoView({block: 'start'})
        }}
      />
    </section>
  )
}

/** 묶음에서 개별 규칙의 검수 현황을 찾는다. */
const RuleSetsPage = () => {
  const query = useRuleSetsQuery()
  const [params] = useSearchParams()
  const resume = params.get('resume')
  if (resume && /^\d+$/.test(resume))
    return <Navigate replace to={ruleSetDetailPath(resume)} />
  return (
    <AdminListState query={query} title='규칙 확인' itemName='규칙'>
      {(ruleSets) => <RuleSetList ruleSets={ruleSets} />}
    </AdminListState>
  )
}

export default RuleSetsPage
