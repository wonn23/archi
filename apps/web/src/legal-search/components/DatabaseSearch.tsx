import {ExclamationCircleOutlined} from '@ant-design/icons'
import type {LegalSearchItem} from '@archi/types'
import {Button, Empty, Form, Input, Tag} from 'antd'
import {useRef, useState} from 'react'
import ArchiAlert from '@/components/ArchiAlert'
import {
  SearchFailure,
  useInfiniteDatabaseSearchQuery,
} from '@/legal-search/database.queries'
import LawArticleLink from '@/regulation-limits/components/LawArticleLink'
import {lawArticleUrl} from '@/regulation-limits/lawLink'

interface Conditions {
  asOf: string
  jurisdiction: string
}
interface Props {
  keyword: string
  conditions: Conditions
  onSearch: (keyword: string, conditions: Conditions) => void
  onReturn: () => void
}

const Result = ({item}: {item: LegalSearchItem}) => {
  const {
    url,
    title,
    path,
    serial,
    authority,
    jurisdiction,
    effective,
    status,
    scope,
    partial,
    match,
    reasons,
    fragmentId,
    applicability,
  } = item
  const titleOnly = status === '본문 미수집' || fragmentId == null
  const reference = {
    title,
    article: path,
    isOrdinance: url.includes('/ordinInfoP.do'),
    sourceUrl: url,
  }
  // 법령은 이름 주소가 현행본을 열므로, 찾은 판본을 가리키는 주소를 그대로 둔다.
  const officialUrl =
    !titleOnly && reference.isOrdinance
      ? (lawArticleUrl(reference) ?? url)
      : url
  const source = /^https:\/\/([a-z0-9-]+\.)*law\.go\.kr\//i.test(url)
  return (
    <li className='separated grid min-w-0 gap-2 py-4 [overflow-wrap:anywhere]'>
      <div className='flex flex-wrap items-center gap-2'>
        <span className='strong'>{scope}</span>
        <Tag
          color='warning'
          icon={<ExclamationCircleOutlined aria-hidden='true' />}
        >
          {titleOnly ? '본문 미수집' : status}
        </Tag>
        {titleOnly && status !== '본문 미수집' && <span>{status}</span>}
        {partial && <span className='secondary'>일부 자료 미확인</span>}
      </div>
      <div className='strong'>
        {!titleOnly && path && source ? (
          <LawArticleLink {...reference} />
        ) : (
          title
        )}
      </div>
      <div className='secondary'>
        {[
          ...new Set([
            authority,
            jurisdiction === 'KR' ? '전국' : jurisdiction,
          ]),
        ]
          .filter(Boolean)
          .join(' · ')}{' '}
        · 시행 {effective ?? '미확인'} · 판본 {serial} · 적용 {applicability}
      </div>
      {!titleOnly && match && (
        <div className='whitespace-pre-wrap'>{match}</div>
      )}
      {!titleOnly && reasons.length > 0 && (
        <div className='secondary'>찾은 이유 · {reasons.join(' · ')}</div>
      )}
      {titleOnly && <div>해당 판본의 원문 확보가 필요합니다.</div>}
      {source ? (
        <a
          href={officialUrl}
          target='_blank'
          rel='noreferrer'
          className='justify-self-start'
        >
          공식 원문 ↗<span className='sr-only'> {title} 새 탭에서 열기</span>
        </a>
      ) : (
        <span>공식 원문 링크 미확보</span>
      )}
    </li>
  )
}

const areaPattern = /^(KR|[0-9]{7}|[가-힣 ]{2,40})$/
const queryPattern = /[가-힣a-z0-9]/i
const validDate = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) &&
  new Date(value).toISOString().startsWith(value)

const DatabaseSearch = ({keyword, conditions, onSearch, onReturn}: Props) => {
  const {jurisdiction, asOf} = conditions
  const [form] = Form.useForm<Conditions & {query: string}>()
  const chooseTerm = (term: string) => {
    form.setFieldValue('query', term)
    form.submit()
  }
  const [attempt, setAttempt] = useState(0)
  const [index, setIndex] = useState(0)
  const heading = useRef<HTMLDivElement>(null)
  const valid =
    validDate(asOf) &&
    (!jurisdiction || areaPattern.test(jurisdiction)) &&
    keyword.length <= 200 &&
    queryPattern.test(keyword)
  const query = useInfiniteDatabaseSearchQuery(
    {query: keyword, asOf, jurisdiction: jurisdiction || null},
    attempt,
    valid,
  )
  const {data, error, isFetching, hasNextPage, fetchNextPage} = query
  const page = data?.pages[index]
  const expired = error instanceof SearchFailure && error.status === 409
  const restart = () => {
    setIndex(0)
    setAttempt((n) => n + 1)
  }
  const go = (next: number) => {
    setIndex(next)
    heading.current?.focus({preventScroll: true})
    heading.current?.scrollIntoView({block: 'nearest'})
  }
  const nextPage = async () => {
    if (data?.pages[index + 1]) return go(index + 1)
    const result = await fetchNextPage({cancelRefetch: false})
    if (result.isSuccess && result.data.pages[index + 1]) go(index + 1)
  }
  const submit = ({
    query,
    asOf,
    jurisdiction,
  }: Conditions & {query: string}) => {
    const area = jurisdiction.trim()
    if (
      keyword === query.trim() &&
      conditions.asOf === asOf &&
      conditions.jurisdiction === area
    )
      restart()
    else onSearch(query.trim(), {asOf, jurisdiction: area})
  }
  const incomplete = page && (!page.complete || page.missing.length > 0)
  return (
    <div className='legal-search min-w-0 [overflow-wrap:anywhere]'>
      <Form
        form={form}
        layout='vertical'
        initialValues={{query: keyword, ...conditions}}
        onFinish={submit}
      >
        <div className='grid gap-4 @3xl:grid-cols-2'>
          <Form.Item
            name='query'
            label='검색어'
            rules={[
              {
                required: true,
                max: 200,
                pattern: queryPattern,
                message: '법령명이나 본문을 200자 이내로 입력하세요.',
              },
            ]}
          >
            <Input
              allowClear
              size='large'
              placeholder='법령명, 조문 번호 또는 본문'
            />
          </Form.Item>
          <div className='grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))]'>
            <Form.Item
              name='jurisdiction'
              label='관할 (선택)'
              rules={[
                {
                  pattern: areaPattern,
                  message: '시군구명, KR 또는 기관 코드 7자리를 입력하세요.',
                },
              ]}
            >
              <Input size='large' placeholder='전체 관할' allowClear />
            </Form.Item>
            <Form.Item
              name='asOf'
              label='법규 기준일'
              rules={[{required: true, message: '기준일을 입력하세요.'}]}
            >
              <Input type='date' size='large' />
            </Form.Item>
          </div>
        </div>
        <div className='mt-4 flex flex-wrap items-center gap-2'>
          <Button size='large' type='primary' htmlType='submit'>
            검색
          </Button>
          <Button size='large' onClick={onReturn}>
            기존 검색으로 돌아가기
          </Button>
        </div>
      </Form>
      <p className='secondary mt-3 mb-3'>
        기존 검색으로 돌아가면 관할과 기준일은 적용되지 않습니다.
      </p>
      <div
        role='status'
        ref={heading}
        tabIndex={-1}
        className='strong my-3 scroll-mt-4 break-keep'
      >
        {keyword && (
          <>
            ‘{keyword}’ · {jurisdiction || '전체 관할'} · 기준일 {asOf}{' '}
          </>
        )}
        {isFetching
          ? '조회 중'
          : page
            ? `· ${index + 1}쪽 · 현재 페이지 ${page.items.length}건`
            : null}
      </div>
      {!keyword && (
        <div className='flex flex-wrap items-center gap-2'>
          추천 검색어{' '}
          {['건폐율', '부설주차장', '일조'].map((term) => (
            <Button key={term} onClick={() => chooseTerm(term)}>
              {term}
            </Button>
          ))}
        </div>
      )}
      {keyword && !valid && (
        <ArchiAlert
          type='warning'
          title='검색어, 관할과 기준일을 확인하세요.'
        />
      )}
      {error && (
        <ArchiAlert
          type='error'
          title={expired ? '검색 기준이 바뀌었습니다' : 'DB 검색 조회 실패'}
          description={error.message}
          action={
            error instanceof SearchFailure &&
            !error.retryable &&
            !expired ? undefined : (
              <Button
                onClick={expired || !page ? restart : nextPage}
                loading={isFetching}
              >
                {expired ? '첫 페이지부터 다시 조회' : '다시 조회'}
              </Button>
            )
          }
        />
      )}
      {page && (
        <div aria-busy={isFetching}>
          {page.modelNotice && (
            <div role='status' className='surface p-3'>
              추천 축소 · {page.modelNotice}
            </div>
          )}
          <p className='secondary mt-3 mb-3'>
            {page.coverage} · 자료 확인{' '}
            {new Date(page.knownAt).toLocaleString('ko-KR', {
              timeZone: 'Asia/Seoul',
            })}{' '}
            (한국 시간) · 검색 세대 {page.generationId}
          </p>
          {incomplete && (
            <ArchiAlert
              type='warning'
              title='일부 자료를 확인하지 못했습니다'
              description={page.missing}
            />
          )}
          {page.suggestions.map((term) => (
            <Button
              className='my-2'
              key={term}
              onClick={() => chooseTerm(term)}
            >
              ‘{term}’로 검색
            </Button>
          ))}
          {!incomplete && !page.items.length && (
            <Empty description='검색 결과가 없습니다' />
          )}
          <ol className='m-0 list-none p-0'>
            {page.items.map((item, i) => (
              <Result key={i} item={item} />
            ))}
          </ol>
          <div className='mt-3 flex flex-wrap justify-center gap-3'>
            {index > 0 && (
              <Button
                disabled={isFetching || !!error}
                onClick={() => go(index - 1)}
              >
                이전 페이지
              </Button>
            )}
            {!error && (hasNextPage || data?.pages[index + 1]) && (
              <Button loading={isFetching} onClick={nextPage}>
                다음 페이지
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
export default DatabaseSearch
