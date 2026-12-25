import {SearchOutlined} from '@ant-design/icons'
import type {LegalChange} from '@archi/types'
import {Collapse, Empty, Input} from 'antd'
import {partition} from 'lodash'
import {useState} from 'react'
import {needsRuleReview} from '@/legal-changes/legalCheckStatus'
import LegalChangeBody from './LegalChangeBody'
import LegalChangeTitle from './LegalChangeTitle'

const ChangeGroup = ({
  changes,
  review,
}: {
  changes: LegalChange[]
  review: boolean
}) => {
  if (!changes.length) return null
  return (
    <section className='min-w-0'>
      <h3 className='review-heading strong m-0 flex flex-wrap gap-2 px-3 py-2'>
        {review ? '재확인이 필요한 개정' : '그 밖의 개정'}
        <span className='accent'>
          {changes.length.toLocaleString('ko-KR')}건
        </span>
      </h3>
      <Collapse
        ghost
        expandIconPlacement='end'
        defaultActiveKey={review ? changes.map(({id}) => id) : []}
        classNames={{
          header: 'review-header',
          title: 'min-w-0',
          body: 'min-w-0 px-0 py-4',
        }}
        items={changes.map((change) => {
          const {id} = change
          return {
            key: id,
            label: <LegalChangeTitle change={change} />,
            children: <LegalChangeBody change={change} />,
          }
        })}
      />
    </section>
  )
}

const normalize = (value: string) => value.replace(/\s/g, '').toLowerCase()

/** 재확인 대상과 나머지 개정의 시행일 순서는 서버 응답을 유지한다. */
const LegalChangeList = ({changes}: {changes: LegalChange[]}) => {
  const [search, setSearch] = useState('')
  const keyword = normalize(search)
  const filtered = keyword
    ? changes.filter(
        ({documentName, localGovernmentName}) =>
          normalize(documentName).includes(keyword) ||
          normalize(localGovernmentName ?? '').includes(keyword),
      )
    : changes
  const [reviews, others] = partition(filtered, needsRuleReview)
  return (
    <section
      aria-labelledby='history-title'
      className='surface flex min-w-0 flex-col gap-4 p-3 min-[841px]:p-4 min-[1021px]:p-6'
    >
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <h2 className='section-title strong m-0' id='history-title'>
          개정 이력{' '}
          <span className='accent' aria-live='polite'>
            {filtered.length.toLocaleString('ko-KR')}건
          </span>
        </h2>
        {changes.length > 0 && (
          <div className='w-full min-[601px]:w-72'>
            <label htmlFor='change-filter' className='sr-only'>
              법령명 또는 지자체 검색
            </label>
            <Input
              id='change-filter'
              className='rule-select max-[841px]:min-h-11'
              allowClear
              value={search}
              onChange={({target}) => setSearch(target.value)}
              placeholder='법령명 또는 지자체 검색'
              prefix={<SearchOutlined aria-hidden='true' />}
            />
          </div>
        )}
      </div>
      {!filtered.length && (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            keyword
              ? '검색 조건에 맞는 개정이 없습니다.'
              : '저장된 개정 이력이 없습니다.'
          }
        />
      )}
      <ChangeGroup changes={reviews} review />
      <ChangeGroup changes={others} review={false} />
    </section>
  )
}
export default LegalChangeList
