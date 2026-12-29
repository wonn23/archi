import type {RuleSetSummary} from '@archi/types'
import {ReloadOutlined} from '@ant-design/icons'
import {Button, Select} from 'antd'
import {uniq} from 'lodash'
import {useMemo, useRef, useState} from 'react'
import AdminListState from '@/admin/AdminListState'
import RuleSetsTable from './components/RuleSetsTable'
import {
  filterRuleSets,
  ruleSetFields,
  ruleSetLabel,
  type RuleSetFilters,
} from './ruleSetFilters'
import {useRuleSetsQuery} from './ruleSets.queries'

const normalize = (text: string) => text.replace(/\s/g, '')

const RuleSetList = ({ruleSets}: {ruleSets: RuleSetSummary[]}) => {
  const heading = useRef<HTMLHeadingElement>(null)
  const [filters, setFilters] = useState<RuleSetFilters>({})
  const [page, setPage] = useState(1)
  const choices = useMemo(
    () =>
      ruleSetFields.map(({key, label}) => ({
        key,
        label,
        options: uniq(ruleSets.map((ruleSet) => ruleSet[key]))
          .sort((a, b) => a.localeCompare(b, 'ko'))
          .map((value) => ({value, label: ruleSetLabel(value)})),
      })),
    [ruleSets],
  )
  const filtered = useMemo(
    () => filterRuleSets(ruleSets, filters),
    [ruleSets, filters],
  )
  const update = (next: RuleSetFilters) => {
    setFilters(next)
    setPage(1)
  }
  const checkedCount = filtered.filter(({status}) => status === '확인').length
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
            확인 {checkedCount.toLocaleString('ko-KR')}개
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
        onPageChange={(next) => {
          setPage(next)
          heading.current?.focus({preventScroll: true})
          heading.current?.scrollIntoView({block: 'start'})
        }}
      />
    </section>
  )
}

/** 한 지역의 한 종류 규칙을 묶음으로 보고, 원문과 대조한 뒤 확인 상태를 적는다. */
const RuleSetsPage = () => {
  const query = useRuleSetsQuery()
  return (
    <AdminListState query={query} title='규칙 확인' itemName='규칙'>
      {(ruleSets) => <RuleSetList ruleSets={ruleSets} />}
    </AdminListState>
  )
}

export default RuleSetsPage
