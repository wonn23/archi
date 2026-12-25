import type {RegulationLimitRuleRow} from '@archi/types'
import {Select} from 'antd'
import {uniq} from 'lodash'
import {useMemo, useRef, useState} from 'react'
import AdminListState from '@/admin/AdminListState'
import OrdinanceListHeader from '@/regulation-limits/components/OrdinanceListHeader'
import RegulationLimitRulesTable from '@/regulation-limits/components/RegulationLimitRulesTable'
import {useRegulationLimitRulesQuery} from './regulationLimits.queries'
import {filterRules, initialRuleFilters, type RuleFilters} from './ruleFilters'

const options = (values: string[]) =>
  uniq(values).map((value) => ({value, label: value}))

const RuleList = ({rules}: {rules: RegulationLimitRuleRow[]}) => {
  const [filters, setFilters] = useState(initialRuleFilters)
  const [page, setPage] = useState(1)
  const heading = useRef<HTMLHeadingElement>(null)
  const {jurisdictions, districts, metric, authority, onlyProvisos} = filters
  const choices = useMemo(
    () => ({
      jurisdictions: options(rules.map(({jurisdiction}) => jurisdiction)),
      districts: options(rules.map(({zoningDistrict}) => zoningDistrict)),
    }),
    [rules],
  )
  const filtered = useMemo(() => filterRules(rules, filters), [rules, filters])
  const update = (change: Partial<RuleFilters>) => {
    setFilters({...filters, ...change})
    setPage(1)
  }
  const changePage = (next: number) => {
    setPage(next)
    heading.current?.focus({preventScroll: true})
    heading.current?.scrollIntoView({block: 'start'})
  }

  return (
    <section
      className='surface flex min-w-0 flex-col gap-4 p-3 min-[841px]:p-4 min-[1021px]:p-6'
      aria-labelledby='rules-title'
    >
      <OrdinanceListHeader
        ref={heading}
        itemName='규칙'
        count={filtered.length}
        label='단서 있는 규칙만'
        checked={onlyProvisos}
        onToggle={(onlyProvisos) => update({onlyProvisos})}
        onReset={() => update(initialRuleFilters)}
      />
      <div className='grid grid-cols-2 gap-3 min-[1021px]:grid-cols-[2fr_2fr_1fr_1fr] min-[1021px]:gap-4'>
        {(['jurisdictions', 'districts'] as const).map((field) => {
          const label = field === 'jurisdictions' ? '지자체' : '용도지역'
          return (
            <div
              key={field}
              className='flex min-w-0 flex-col gap-1.5 max-[601px]:col-span-2'
            >
              <label className='secondary strong' htmlFor={field}>
                {label}
              </label>
              <Select
                id={field}
                mode='multiple'
                allowClear
                showSearch
                maxTagCount='responsive'
                placeholder={`전체 ${label}`}
                value={field === 'jurisdictions' ? jurisdictions : districts}
                options={choices[field]}
                onChange={(values: string[]) => update({[field]: values})}
                className='rule-select min-h-11 min-[841px]:min-h-10'
              />
            </div>
          )
        })}
        <div className='flex min-w-0 flex-col gap-1.5'>
          <label className='secondary strong' htmlFor='rule-metric'>
            항목
          </label>
          <Select
            id='rule-metric'
            value={metric}
            options={options(['전체', '건폐율', '용적률'])}
            onChange={(metric) => update({metric})}
            className='rule-select min-h-11 min-[841px]:min-h-10'
          />
        </div>
        <div className='flex min-w-0 flex-col gap-1.5'>
          <label className='secondary strong' htmlFor='rule-authority'>
            구분
          </label>
          <Select
            id='rule-authority'
            value={authority}
            options={options(['전체', '시행령', '조례'])}
            onChange={(authority) => update({authority})}
            className='rule-select min-h-11 min-[841px]:min-h-10'
          />
        </div>
      </div>
      <RegulationLimitRulesTable
        rules={filtered}
        page={page}
        onPageChange={changePage}
      />
    </section>
  )
}

const RegulationLimitRulesPage = () => {
  const query = useRegulationLimitRulesQuery()
  return (
    <AdminListState query={query} title='건폐율·용적률 조례' itemName='규칙'>
      {(rules) => <RuleList rules={rules} />}
    </AdminListState>
  )
}
export default RegulationLimitRulesPage
