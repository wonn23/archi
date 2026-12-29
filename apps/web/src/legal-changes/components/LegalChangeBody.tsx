import type {LegalChange, LegalChangeRule} from '@archi/types'
import {Table, type TableColumnsType, Typography} from 'antd'
import ArchiAlert from '@/components/ArchiAlert'
import {useMobile} from '@/components/useMobile'
import {toSeoulDateTime} from '@/legal-changes/legalCheckStatus'
import ChangeChip from './ChangeChip'
import HandledRules from './HandledRules'
import LegalChangeArticles from './LegalChangeArticles'
import RuleDecisionButton from './RuleDecisionButton'

const tones = {
  변경됨: 'warning',
  삭제됨: 'error',
  폐지됨: 'error',
  연계변경: 'info',
} as const

const revision = ({result}: LegalChangeRule) => (
  <ChangeChip tone={tones[result]}>{result}</ChangeChip>
)

const changed = ({changedArticles}: LegalChangeRule) =>
  changedArticles.join(', ') || '—'

// 건물용도 묶음은 근거 별표가 스무 개가 넘는다
const MAX_SOURCES = 3

const sources = ({sourceArticles}: LegalChangeRule) => {
  const shown = sourceArticles.slice(0, MAX_SOURCES).join(', ') || '—'
  const restCount = sourceArticles.length - MAX_SOURCES
  return restCount > 0 ? `${shown} 외 ${restCount}개` : shown
}

const columns: TableColumnsType<LegalChangeRule> = [
  {title: '지역', dataIndex: 'jurisdiction', width: 150},
  {title: '규칙 종류', dataIndex: 'type', width: 120},
  {
    title: '규칙 수',
    dataIndex: 'ruleCount',
    align: 'right',
    width: 80,
    render: (value: number) => value.toLocaleString('ko-KR'),
  },
  {
    title: '근거 조문',
    dataIndex: 'sourceArticles',
    render: (_, rule) => sources(rule),
  },
  {
    title: '변경 유형',
    dataIndex: 'result',
    width: 105,
    render: (_, rule) => revision(rule),
  },
]

const compact: TableColumnsType<LegalChangeRule> = [
  {
    title: '규칙 묶음',
    key: 'rule',
    width: '44%',
    render: (_, rule) => {
      const {jurisdiction, type, ruleCount} = rule
      return (
        <div className='flex flex-col items-start gap-1'>
          <span className='strong'>{jurisdiction}</span>
          <span>
            {type} {ruleCount.toLocaleString('ko-KR')}개
          </span>
          {revision(rule)}
        </div>
      )
    },
  },
  {
    title: '조문 대조',
    key: 'articles',
    render: (_, rule) => {
      const {changedArticles} = rule
      return (
        <div className='flex flex-col gap-0.5'>
          <span className='secondary caption'>근거 조문</span>
          {sources(rule)}
          {changedArticles.length > 0 && (
            <>
              <span className='secondary caption mt-1'>바뀐 조문</span>
              {changed(rule)}
            </>
          )}
        </div>
      )
    },
  },
]

const LegalChangeBody = ({change}: {change: LegalChange}) => {
  const mobile = useMobile()
  const {
    id: changeId,
    rules,
    // 이 값을 주지 않는 옛 api와 함께 배포돼 있는 동안에도 화면이 열려야 한다
    handledRules = [],
    previousEffectiveFrom,
    sourceUrl,
    isAbolished,
    isUpcoming,
    effectiveFrom,
    detectedAt,
    promulgatedDate,
    previousName,
  } = change
  const action = (rule: LegalChangeRule) => (
    <RuleDecisionButton changeId={changeId} rule={rule} />
  )
  const wide: TableColumnsType<LegalChangeRule> = isAbolished
    ? columns
    : [
        ...columns,
        {
          title: '바뀐 조문',
          dataIndex: 'changedArticles',
          render: (_, rule) => changed(rule),
        },
      ]
  return (
    <div className='rule-evidence flex min-w-0 flex-col gap-4'>
      <div className='secondary flex flex-wrap items-center gap-x-4 gap-y-1'>
        <span>
          {isAbolished ? '폐지 전 마지막 시행일' : '이전 시행일'}{' '}
          {previousEffectiveFrom}
        </span>
        <span>공포일 {promulgatedDate}</span>
        {previousName && <span>옛 이름 {previousName}</span>}
        <span>개정 확인 {toSeoulDateTime(detectedAt)}</span>
        {sourceUrl && (
          <Typography.Link href={sourceUrl} target='_blank' rel='noreferrer'>
            공식 원문 ↗
          </Typography.Link>
        )}
      </div>
      {isAbolished && (
        <ArchiAlert
          type='warning'
          title={`${effectiveFrom} ${isUpcoming ? '폐지 예정입니다.' : '폐지됐습니다.'}`}
          description='대신 적용할 규정을 확인하세요. 규칙의 수치와 종료일은 자동으로 바뀌지 않습니다.'
        />
      )}
      {rules.length > 0 && (
        <section className='min-w-0'>
          <h4 className='strong m-0 mb-2'>재확인할 규칙 묶음</h4>
          <Table<LegalChangeRule>
            size='small'
            rowKey='ruleSetId'
            tableLayout='fixed'
            scroll={mobile ? undefined : {x: 824}}
            classNames={{
              header: {cell: 'rule-heading'},
              body: {cell: 'rule-cell'},
            }}
            columns={
              mobile
                ? [
                    ...compact,
                    {
                      title: '처리',
                      key: 'decision',
                      width: 76,
                      render: (_, rule) => action(rule),
                    },
                  ]
                : [
                    ...wide,
                    {
                      title: '처리',
                      key: 'decision',
                      width: 84,
                      align: 'center',
                      render: (_, rule) => action(rule),
                    },
                  ]
            }
            dataSource={rules}
            pagination={false}
          />
        </section>
      )}
      {handledRules.length > 0 && (
        <HandledRules changeId={changeId} rules={handledRules} />
      )}
      <div className='secondary'>
        적용 시점과 경과조치는 원문 부칙에서 확인하세요.
      </div>
      {!isAbolished && <LegalChangeArticles change={change} />}
    </div>
  )
}
export default LegalChangeBody
