import type {ParkingRequirementRuleRow} from '@archi/types'
import {Empty, Select} from 'antd'
import {uniq} from 'lodash'
import {useMemo, useRef, useState} from 'react'
import AdminListState from '@/admin/AdminListState'
import ParkingRequirementRulesTable from '@/parking-requirements/components/ParkingRequirementRulesTable'
import UncollectedOrdinances from '@/parking-requirements/components/UncollectedOrdinances'
import {matchesClauseOption} from '@/regulation-limits/clauseFilters'
import OrdinanceListHeader from '@/regulation-limits/components/OrdinanceListHeader'
import {useParkingRequirementRulesQuery} from './parkingRequirement.queries'
import {filterParkingRules, type ParkingRuleFilters} from './parkingRuleFilters'

const fields = [
  {key: 'jurisdiction', label: '지자체'},
  {key: 'uses', label: '건축물 용도'},
  {key: 'region', label: '구역'},
  {key: 'verificationStatus', label: '검증 상태'},
] as const

const ParkingList = ({rules}: {rules: ParkingRequirementRuleRow[]}) => {
  const heading = useRef<HTMLHeadingElement>(null)
  const [filters, setFilters] = useState<ParkingRuleFilters>({})
  const [page, setPage] = useState(1)
  const choices = useMemo(
    () =>
      fields.map(({key, label}) => ({
        key,
        label,
        options: uniq(rules.flatMap((rule) => rule[key]))
          .sort((a, b) => a.localeCompare(b, 'ko'))
          .map((value) => ({
            value,
            label: value === '원문대조' ? '원문 대조' : value,
          })),
      })),
    [rules],
  )
  const filtered = useMemo(
    () => filterParkingRules(rules, filters),
    [rules, filters],
  )
  const update = (next: ParkingRuleFilters) => {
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
        label='제외 용도 있는 기준만'
        checked={!!filters.onlyExclusions}
        onToggle={(onlyExclusions) => update({...filters, onlyExclusions})}
        onReset={() => update({})}
      />
      <div className='grid grid-cols-2 gap-3 min-[1021px]:grid-cols-[1.5fr_1.5fr_1fr_1fr] min-[1021px]:gap-4'>
        {choices.map(({key, label, options}) => (
          <div
            key={key}
            className={`flex min-w-0 flex-col gap-1.5 ${key === 'jurisdiction' || key === 'uses' ? 'max-[601px]:col-span-2' : ''}`}
          >
            <label className='secondary strong' htmlFor={`parking-${key}`}>
              {label}
            </label>
            <Select
              id={`parking-${key}`}
              mode='multiple'
              allowClear
              showSearch={{filterOption: matchesClauseOption}}
              maxTagCount={key === 'verificationStatus' ? 1 : 'responsive'}
              placeholder={key === 'region' ? '모든 구역' : '전체'}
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
      <ParkingRequirementRulesTable
        rules={filtered}
        selectedUses={filters.uses}
        page={page}
        onPageChange={changePage}
      />
    </section>
  )
}

/** 미수집 사유는 설치기준이 한 건도 없거나 목록을 필터링한 경우에도 남겨 둔다. */
const ParkingRequirementRulesPage = () => {
  const query = useParkingRequirementRulesQuery()
  return (
    <AdminListState query={query} title='주차장 조례' itemName='기준'>
      {({rules, uncollected}) => (
        <>
          <UncollectedOrdinances ordinances={uncollected} />
          {rules.length ? (
            <ParkingList rules={rules} />
          ) : (
            <Empty description='등록된 설치기준이 없습니다.' />
          )}
        </>
      )}
    </AdminListState>
  )
}

export default ParkingRequirementRulesPage
