import {useState} from 'react'
import {Button, Drawer, Form, Input, Select} from 'antd'
import {useQuery} from '@tanstack/react-query'
import ArchiAlert from '@/components/ArchiAlert'
import {legalDrawerClassNames} from '@/components/legalDrawer'
import {
  direct,
  features,
  phases,
  loadTransition,
  type Selection,
} from './transition'

const options = (map: Record<string, string>) =>
  Object.entries(map).map(([value, label]) => ({value, label}))
const Result = ({query, attempt}: {query: Selection; attempt: number}) => {
  const {phase, jurisdiction, feature, topic} = query
  const {data, error, isFetching} = useQuery({
    queryKey: ['transition', query, attempt],
    queryFn: ({signal}) => loadTransition(query, signal),
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: false,
  })
  if (isFetching) return <div role='status'>전환 상태를 조회하고 있습니다.</div>
  if (error || !data)
    return (
      <ArchiAlert
        type='error'
        title='전환 상태 확인 필요'
        description={
          error?.message.match(/^(관할 코드|아직 저장|조회할 수|조회 조건)/)
            ? error.message
            : '연결 상태를 확인하고 다시 조회하세요.'
        }
      />
    )
  const {
    route,
    collector,
    asOf,
    legacyAsOf,
    generationId,
    stale,
    supported,
    reason,
    holds,
    pending,
    evidence,
  } = data
  return (
    <div role='status' className='grid gap-3 break-words'>
      <strong>
        {phase === 'live' ? '훈련 종료 기록' : '과거 기록 · ' + phases[phase]} ·{' '}
        {jurisdiction === '5670000'
          ? '창원시'
          : jurisdiction === '5250000'
            ? '울진군'
            : jurisdiction}
      </strong>
      <div>
        {topic} · {features[feature]} · {route} 경로
      </div>
      {supported && (
        <div className='grid gap-1'>
          <strong>
            {route === '보류' ? '조회' : route + ' 경로'} 자료 기준일{' '}
            {asOf ?? '미확인'}
          </strong>
          {route !== '기존' && (
            <div>기존 경로 자료 기준일 {legacyAsOf ?? '미확인'}</div>
          )}
          <div>
            기준일은 자료를 확인한 날입니다. 조례 시행일은 별도로 확인하세요.
          </div>
          <div>
            수집기 {collector}
            {generationId != null && ' · ' + generationId + '세대'}
          </div>
          <div>
            미처리 {pending}건 · 보류 {holds}건
          </div>
        </div>
      )}
      <ArchiAlert
        type={stale || route === '보류' ? 'warning' : 'info'}
        title={
          !supported
            ? '지원 범위 밖'
            : stale
              ? '기존 경로만 정정 미반영 · 최신 비교 보류'
              : route === '보류'
                ? '검토 보류'
                : '근거 확인 필요'
        }
        description={reason}
      />
      {evidence.map(({title, path, serial, fragmentId}, i) => (
        <div key={i}>
          <strong>
            {title} {path}
          </strong>
          <div>
            판본 {serial}
            {fragmentId !== null && ' · 조문 ID ' + fragmentId}
          </div>
        </div>
      ))}
    </div>
  )
}
const Panel = ({initial}: {initial?: string | null}) => {
  const [attempt, setAttempt] = useState(0)
  const [query, setQuery] = useState<Selection>()
  return (
    <div className='grid gap-4'>
      <div>
        창원시(5670000)와 울진군(5250000)의 건폐율 훈련 기록입니다. 실시간 운영
        상태가 아닙니다. 실제 적용 판정과 미승인 자동 비교는 제공하지 않습니다.
      </div>
      <Form<Selection>
        layout='vertical'
        name='transition'
        initialValues={{
          jurisdiction: initial || '',
          topic: '건폐율',
          feature: 'search',
          phase: 'live',
        }}
        onValuesChange={() => setQuery(undefined)}
        onFinish={(values) => {
          setAttempt((n) => n + 1)
          setQuery(values)
        }}
      >
        <div className='grid gap-x-3 sm:grid-cols-2'>
          <Form.Item
            label='관할 코드'
            name='jurisdiction'
            rules={[
              {
                required: true,
                pattern: /^\d{7}$/,
                message: '관할 코드 7자리를 입력하세요.',
              },
            ]}
          >
            <Input inputMode='numeric' />
          </Form.Item>
          <Form.Item
            label='분야'
            name='topic'
            rules={[
              {required: true, whitespace: true, message: '분야를 입력하세요.'},
            ]}
          >
            <Input maxLength={60} />
          </Form.Item>
          <Form.Item label='조회 기능' name='feature'>
            <Select options={options(features)} />
          </Form.Item>
          <Form.Item label='훈련 시점' name='phase'>
            <Select options={options(phases)} />
          </Form.Item>
        </div>
        <Button type='primary' htmlType='submit'>
          상태 조회
        </Button>
      </Form>
      {query && <Result attempt={attempt} query={query} />}
      <a href={direct} target='_blank' rel='noreferrer'>
        국가법령정보센터에서 직접 확인 (새 창)
      </a>
    </div>
  )
}
const TransitionDrawer = ({initial}: {initial?: string | null}) => {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button aria-haspopup='dialog' onClick={() => setOpen(true)}>
        전환 훈련 기록
      </Button>
      <Drawer
        title='관할별 전환 상태 · 훈련 기록'
        open={open}
        onClose={() => setOpen(false)}
        size='min(600px, 100vw)'
        classNames={legalDrawerClassNames}
      >
        {open && <Panel initial={initial} />}
      </Drawer>
    </>
  )
}
export default TransitionDrawer
