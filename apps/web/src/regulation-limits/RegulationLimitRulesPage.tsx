import {ReloadOutlined} from '@ant-design/icons'
import type {RegulationLimitRuleRow} from '@archi/types'
import {Alert, Button, Checkbox, Empty, Select, Spin} from 'antd'
import {uniq} from 'lodash'
import {useMemo, useRef, useState} from 'react'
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
      <div className='flex flex-wrap items-center justify-between gap-2 max-[481px]:flex-col max-[481px]:items-start max-[481px]:gap-1'>
        <h2
          ref={heading}
          tabIndex={-1}
          className='section-title strong m-0 scroll-mt-6'
          id='rules-title'
        >
          규칙 목록{' '}
          <span className='accent' aria-live='polite'>
            {filtered.length.toLocaleString('ko-KR')}건
          </span>
        </h2>
        <div className='rule-actions flex items-center gap-2 max-[481px]:w-full max-[481px]:justify-between'>
          <Checkbox
            className='items-center max-[841px]:min-h-11'
            checked={onlyProvisos}
            onChange={({target}) => update({onlyProvisos: target.checked})}
          >
            단서 있는 규칙만
          </Checkbox>
          <Button
            type='text'
            className='max-[841px]:min-h-11'
            icon={<ReloadOutlined aria-hidden='true' />}
            onClick={() => update(initialRuleFilters)}
          >
            초기화
          </Button>
        </div>
      </div>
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
  const {data, isError, isFetching, isPaused, refetch} =
    useRegulationLimitRulesQuery()
  if (!data && !isError) {
    return (
      <div role='status' className='secondary flex items-center gap-2'>
        {!isPaused && <Spin size='small' />}
        {isPaused ? '연결 대기 중' : '규칙 목록을 불러오는 중입니다.'}
      </div>
    )
  }
  return (
    <>
      {isError && (
        <Alert
          type='error'
          showIcon
          title='건폐율·용적률 조례 조회 실패'
          description={
            data
              ? '최신 규칙을 불러오지 못해 이전 목록을 표시합니다.'
              : '규칙 목록과 근거를 불러오지 못했습니다.'
          }
          action={
            <Button loading={isFetching} onClick={() => void refetch()}>
              다시 조회
            </Button>
          }
        />
      )}
      {data &&
        (data.length ? (
          <RuleList rules={data} />
        ) : (
          <Empty description='등록된 규칙이 없습니다.' />
        ))}
    </>
  )
}

export default RegulationLimitRulesPage
