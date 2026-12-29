import type {RuleRow} from '@archi/types'
import {Select} from 'antd'
import {uniq} from 'lodash'
import {useMemo, useRef, useState} from 'react'
import AdminListState from '@/admin/AdminListState'
import ArchiAlert from '@/components/ArchiAlert'
import {matchesClauseOption} from '@/regulation-limits/clauseFilters'
import OrdinanceListHeader from '@/regulation-limits/components/OrdinanceListHeader'
import RuleRowsTable from './components/RuleRowsTable'
import {RULE_LISTS, type RuleListName} from './ruleListKinds'
import {
  fieldValues,
  filterRuleRows,
  type RuleRowFilters,
} from './ruleRowFilters'
import {useRulesQuery} from './rules.queries'

interface RuleListProps {
  kind: RuleListName
}

const RuleList = ({kind, rows}: RuleListProps & {rows: RuleRow[]}) => {
  const {fields, place} = RULE_LISTS[kind]
  const heading = useRef<HTMLHeadingElement>(null)
  const [filters, setFilters] = useState<RuleRowFilters>({})
  const [page, setPage] = useState(1)
  const choices = useMemo(
    () =>
      fields.map(({key, label}) => ({
        key,
        label,
        options: uniq(rows.flatMap((row) => fieldValues(row, key)))
          .sort((a, b) => a.localeCompare(b, 'ko'))
          .map((value) => ({
            value,
            label: value === '원문대조' ? '원문 대조' : value,
          })),
      })),
    [fields, rows],
  )
  const filtered = useMemo(() => filterRuleRows(rows, filters), [rows, filters])
  const update = (next: RuleRowFilters) => {
    setFilters(next)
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
        itemName='기준'
        count={filtered.length}
        label='조문이 바뀐 기준만'
        checked={!!filters.onlyRevised}
        onToggle={(onlyRevised) => update({...filters, onlyRevised})}
        onReset={() => update({})}
      />
      <div className='grid grid-cols-1 gap-3 min-[601px]:grid-cols-2 min-[1021px]:grid-flow-col min-[1021px]:auto-cols-fr min-[1021px]:grid-cols-none min-[1021px]:gap-4'>
        {choices.map(({key, label, options}) => (
          <div key={key} className='flex min-w-0 flex-col gap-1.5'>
            <label className='secondary strong' htmlFor={`rule-${key}`}>
              {label}
            </label>
            <Select
              id={`rule-${key}`}
              mode='multiple'
              allowClear
              showSearch={{filterOption: matchesClauseOption}}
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
      <RuleRowsTable
        rows={filtered}
        place={place}
        page={page}
        onPageChange={changePage}
      />
    </section>
  )
}

/** 대지 안의 공지·공개공지·건물 용도 규칙 목록. 종류마다 필터와 첫 칸만 다르다. */
const RuleListPage = ({kind}: RuleListProps) => {
  const config = RULE_LISTS[kind]
  const {type, title} = config
  const query = useRulesQuery(type)
  return (
    <AdminListState query={query} title={title} itemName='기준'>
      {(rows) => (
        <>
          {'notice' in config && <ArchiAlert type='info' {...config.notice} />}
          <RuleList kind={kind} rows={rows} />
        </>
      )}
    </AdminListState>
  )
}

export default RuleListPage
