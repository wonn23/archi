import styles from './ReviewGroups.module.css'
import {features} from '@/lib/features'
import {useReviewSession} from '@/land/reviewSession'
import {SearchOutlined} from '@ant-design/icons'
import {Button, Collapse, Segmented} from 'antd'
import {castArray} from 'lodash'
import {useLayoutEffect, useState} from 'react'
import ArchiAlert from '@/components/ArchiAlert'
import {needsAttention} from '@/review/reviewStatus'
import ReviewItemLabel, {type ReviewEntry} from './ReviewItemLabel'

interface ReviewGroup {
  title: string
  entries: ReviewEntry[]
}
interface ReviewGroupsProps {
  groups: ReviewGroup[]
  sources: ReviewEntry[]
  onSearch: (keyword: string) => void
}

const ReviewGroups = ({groups, sources, onSearch}: ReviewGroupsProps) => {
  const view = useReviewSession((state) => state.view)
  const expanded = useReviewSession((state) => state.expanded)
  const [target, setTarget] = useState<{key: string} | null>(null)
  const visible =
    view === '검토 결과' ? groups : [{title: '원자료', entries: sources}]
  const keys = visible.flatMap((group) => group.entries.map((item) => item.key))
  const allOpen = keys.every((key) => expanded.includes(key))
  const attention = groups
    .flatMap((group) => group.entries)
    .flatMap((entry) => {
      const {key} = entry
      const results = 'indicators' in entry ? entry.indicators : [entry]
      return results
        .filter(({status}) => needsAttention(status))
        .map(({title, status}) => ({key, title, status}))
    })

  // 한 묶음을 조작해도 다른 묶음과 다른 탭의 펼침 상태는 보존한다.
  const update = (range: string[], next: string[]) => {
    useReviewSession.setState(({expanded: previous}) => ({
      expanded: [...previous.filter((key) => !range.includes(key)), ...next],
    }))
  }
  const jumpTo = (key: string) => {
    useReviewSession.setState({view: '검토 결과'})
    update([key], [key])
    setTarget({key})
  }
  useLayoutEffect(() => {
    if (!target) return
    const header = document
      .getElementById(`review-${target.key}`)
      ?.closest<HTMLElement>('.review-header')
    header?.focus({preventScroll: true})
    header?.scrollIntoView({block: 'center'})
  }, [target])

  return (
    <>
      {attention.length > 0 && (
        <ArchiAlert
          type='warning'
          title={`추가 확인 ${attention.length}건`}
          description={
            <div className='flex flex-wrap gap-x-4 max-[481px]:flex-col'>
              {attention.map(({key, title, status}) => (
                <Button
                  key={`${key}-${title}`}
                  type='link'
                  className={`${styles.reviewJump} h-auto min-h-8 justify-start p-0 max-[481px]:min-h-11`}
                  onClick={() => jumpTo(key)}
                >
                  {title} · {status} ↗
                </Button>
              ))}
            </div>
          }
        />
      )}
      <a
        href='#building-plan'
        className='flex min-h-11 items-center justify-center min-[841px]:hidden'
      >
        건축계획 입력으로 이동 ↓
      </a>
      <div className='surface review-list min-w-0 p-3 min-[841px]:p-4 min-[1021px]:p-6'>
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <Segmented
            aria-label='자료 구분'
            classNames={{item: styles.reviewViewOption}}
            options={['검토 결과', '원자료']}
            value={view}
            onChange={(value) =>
              useReviewSession.setState({
                view: value === '원자료' ? value : '검토 결과',
              })
            }
          />
          <Button
            type='text'
            size='small'
            onClick={() => update(keys, allOpen ? [] : keys)}
          >
            {allOpen ? '상세 모두 접기' : '상세 모두 펼치기'}
          </Button>
        </div>
        {visible.map(({title, entries}, i) => {
          const range = entries.map((entry) => entry.key)
          return (
            <section key={title} className='mt-4'>
              <h3 className='review-heading strong m-0 flex items-center gap-2 px-3 py-2'>
                {view === '검토 결과' && (
                  <span className='accent' aria-hidden='true'>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                )}
                {title}
              </h3>
              <Collapse
                ghost
                expandIconPlacement='end'
                activeKey={expanded.filter((key) => range.includes(key))}
                onChange={(next) => update(range, next)}
                classNames={{
                  header: 'review-header',
                  title: 'min-w-0',
                  body: 'review-body min-w-0 overflow-x-auto',
                }}
                items={entries.map((entry) => ({
                  key: entry.key,
                  label: <ReviewItemLabel entry={entry} />,
                  children: (
                    <>
                      {entry.children}
                      {features.legalSearch && (
                        <div className='mt-2 flex flex-wrap gap-x-4'>
                          {castArray(entry.searchKeyword ?? entry.title).map(
                            (keyword) => (
                              <Button
                                key={keyword}
                                type='link'
                                className='px-0 max-[481px]:min-h-11'
                                icon={<SearchOutlined aria-hidden='true' />}
                                aria-label={`${Array.isArray(entry.searchKeyword) ? keyword : entry.title} 관련 법규 검색`}
                                aria-haspopup='dialog'
                                onClick={() => onSearch(keyword)}
                              >
                                {Array.isArray(entry.searchKeyword)
                                  ? `${keyword} 법규 검색`
                                  : '관련 법규 검색'}
                              </Button>
                            ),
                          )}
                        </div>
                      )}
                    </>
                  ),
                }))}
              />
            </section>
          )
        })}
      </div>
    </>
  )
}
export default ReviewGroups
