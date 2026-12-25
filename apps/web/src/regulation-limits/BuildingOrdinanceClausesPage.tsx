import {DownOutlined, ReloadOutlined, UpOutlined} from '@ant-design/icons'
import type {BuildingOrdinanceClauseRow} from '@archi/types'
import {Button, Checkbox, Select} from 'antd'
import {uniq} from 'lodash'
import {useMemo, useRef, useState} from 'react'
import BuildingOrdinanceClausesTable from '@/regulation-limits/components/BuildingOrdinanceClausesTable'
import OrdinanceQueryState from '@/regulation-limits/components/OrdinanceQueryState'
import {
  clauseFields,
  clauseLabel,
  filterClauses,
  matchesClauseOption,
  type ClauseFilters,
} from './clauseFilters'
import {useBuildingOrdinanceClausesQuery} from './regulationLimits.queries'

const ClauseList = ({clauses}: {clauses: BuildingOrdinanceClauseRow[]}) => {
  const heading = useRef<HTMLHeadingElement>(null)
  const [filters, setFilters] = useState<ClauseFilters>({})
  const [expanded, setExpanded] = useState(false)
  const [page, setPage] = useState(1)
  const fields = useMemo(
    () =>
      clauseFields.map(({key, label}) => ({
        key,
        label,
        options: uniq(clauses.map((row) => row[key]))
          .sort((a, b) => a.localeCompare(b, 'ko'))
          .map((value) => ({value, label: clauseLabel(value)})),
      })),
    [clauses],
  )
  const filtered = useMemo(
    () => filterClauses(clauses, filters),
    [clauses, filters],
  )
  const extra = fields.slice(3)
  const active = extra.filter(({key}) => filters[key]?.length).length
  const update = (next: ClauseFilters) => {
    setFilters(next)
    setPage(1)
  }
  const changePage = (next: number) => {
    setPage(next)
    heading.current?.focus({preventScroll: true})
    heading.current?.scrollIntoView({block: 'start'})
  }

  const field = ({key, label, options}: (typeof fields)[number]) => (
    <div
      key={key}
      className={`flex min-w-0 flex-col gap-1.5 ${key === 'jurisdiction' || key === 'metric' ? 'max-[601px]:col-span-2' : ''}`}
    >
      <label className='secondary strong' htmlFor={`clause-${key}`}>
        {label}
      </label>
      <Select
        id={`clause-${key}`}
        mode='multiple'
        allowClear
        showSearch={{filterOption: matchesClauseOption}}
        maxTagCount={key === 'verificationStatus' ? 1 : 'responsive'}
        placeholder='전체'
        value={filters[key] ?? []}
        options={options}
        onChange={(values: string[]) => update({...filters, [key]: values})}
        className='rule-select min-h-11 min-[841px]:min-h-10'
      />
    </div>
  )

  return (
    <section
      className='surface flex min-w-0 flex-col gap-4 p-3 min-[841px]:p-4 min-[1021px]:p-6'
      aria-labelledby='rules-title'
    >
      <div className='flex flex-wrap items-center justify-between gap-2 max-[481px]:flex-col max-[481px]:items-start max-[481px]:gap-1'>
        <h2
          ref={heading}
          tabIndex={-1}
          className='section-title strong m-0 scroll-mt-6'
          id='rules-title'
        >
          조문 목록{' '}
          <span className='accent' aria-live='polite'>
            {filtered.length.toLocaleString('ko-KR')}건
          </span>
        </h2>
        <div className='rule-actions flex items-center gap-2 max-[481px]:w-full max-[481px]:justify-between'>
          <Checkbox
            className='items-center max-[841px]:min-h-11'
            checked={!!filters.onlyRepealed}
            onChange={({target}) =>
              update({...filters, onlyRepealed: target.checked})
            }
          >
            삭제 조문 인용만
          </Checkbox>
          <Button
            type='text'
            className='max-[841px]:min-h-11'
            icon={<ReloadOutlined aria-hidden='true' />}
            onClick={() => update({})}
          >
            초기화
          </Button>
        </div>
      </div>
      <div className='grid grid-cols-2 items-end gap-3 min-[1021px]:grid-cols-[1.25fr_1fr_1fr_auto] min-[1021px]:gap-4'>
        {fields.slice(0, 3).map(field)}
        <Button
          icon={
            expanded ? (
              <UpOutlined aria-hidden='true' />
            ) : (
              <DownOutlined aria-hidden='true' />
            )
          }
          aria-expanded={expanded}
          aria-controls='clause-more'
          onClick={() => setExpanded(!expanded)}
          className='max-[841px]:min-h-11 max-[481px]:px-1'
        >
          상세 필터{active > 0 && ` (${active})`}
        </Button>
      </div>
      <div id='clause-more' hidden={!expanded}>
        {expanded && (
          <div className='grid grid-cols-1 gap-3 min-[601px]:grid-cols-3 min-[1021px]:gap-4'>
            {extra.map(field)}
          </div>
        )}
      </div>
      <BuildingOrdinanceClausesTable
        clauses={filtered}
        page={page}
        onPageChange={changePage}
      />
    </section>
  )
}

const BuildingOrdinanceClausesPage = () => {
  const query = useBuildingOrdinanceClausesQuery()
  return (
    <OrdinanceQueryState query={query} title='일조·높이 조례' itemName='조문'>
      {(clauses) => <ClauseList clauses={clauses} />}
    </OrdinanceQueryState>
  )
}

export default BuildingOrdinanceClausesPage
