import type {LegalChange, LegalChangeRule} from '@archi/types'
import {Table, type TableColumnsType, Typography} from 'antd'
import ArchiAlert from '@/components/ArchiAlert'
import {useMobile} from '@/components/useMobile'
import {toSeoulDateTime} from '@/legal-changes/legalCheckStatus'
import {formatArticle} from '@/regulation-limits/lawLink'
import ChangeChip from './ChangeChip'
import LegalChangeArticles from './LegalChangeArticles'

const revision = ({result}: LegalChangeRule) => (
  <ChangeChip tone={result === '변경됨' ? 'warning' : 'error'}>
    {result}
  </ChangeChip>
)

const changed = ({changedArticles}: LegalChangeRule) =>
  changedArticles.map(formatArticle).join(', ') || '—'

const columns: TableColumnsType<LegalChangeRule> = [
  {title: '용도지역', dataIndex: 'zoningDistrict', width: 135},
  {title: '항목', dataIndex: 'metric', width: 78},
  {
    title: '저장값',
    dataIndex: 'maxPercent',
    align: 'right',
    width: 90,
    render: (value: string) => <span className='accent strong'>{value}%</span>,
  },
  {
    title: '근거 조문',
    dataIndex: 'sourceArticle',
    render: (value: string) => formatArticle(value),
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
    title: '규칙 · 저장값',
    key: 'rule',
    width: '44%',
    render: (_, rule) => {
      const {zoningDistrict, metric, maxPercent} = rule
      return (
        <div className='flex flex-col items-start gap-1'>
          <span className='strong'>{zoningDistrict}</span>
          <span>
            {metric} <span className='accent strong'>{maxPercent}%</span>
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
      const {sourceArticle, changedArticles} = rule
      return (
        <div className='flex flex-col gap-0.5'>
          <span className='secondary caption'>근거 조문</span>
          {formatArticle(sourceArticle)}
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
    rules,
    unlinkedRuleCount,
    previousEffectiveFrom,
    sourceUrl,
    isAbolished,
    isUpcoming,
    effectiveFrom,
    detectedAt,
  } = change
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
      {unlinkedRuleCount > 0 && (
        <ArchiAlert
          type='warning'
          title={`근거 조문 미연결 ${unlinkedRuleCount}개`}
          description='개정의 영향을 자동으로 확인하지 못했습니다. 원문에서 직접 확인하세요.'
        />
      )}
      {rules.length > 0 && (
        <section className='min-w-0'>
          <h4 className='strong m-0 mb-2'>재확인할 규칙</h4>
          <Table<LegalChangeRule>
            size='small'
            rowKey='ruleId'
            tableLayout='fixed'
            scroll={mobile ? undefined : {x: 740}}
            classNames={{
              header: {cell: 'rule-heading'},
              body: {cell: 'rule-cell'},
            }}
            columns={mobile ? compact : wide}
            dataSource={rules}
            pagination={false}
          />
        </section>
      )}
      <div className='secondary'>
        적용 시점과 경과조치는 원문 부칙에서 확인하세요.
      </div>
      {!isAbolished && <LegalChangeArticles change={change} />}
    </div>
  )
}
export default LegalChangeBody
