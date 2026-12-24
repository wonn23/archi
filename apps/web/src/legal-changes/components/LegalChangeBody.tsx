import LegalChangeArticles from '@/legal-changes/components/LegalChangeArticles'
import type {LegalChange, LegalChangeRule} from '@archi/types'
import {Alert, Table, type TableColumnsType, Typography} from 'antd'
import type {FunctionComponent} from 'react'

const RULE_COLUMNS: TableColumnsType<LegalChangeRule> = [
  {title: '용도지역', dataIndex: 'zoningDistrict'},
  {title: '항목', dataIndex: 'metric'},
  {
    title: '현재 규칙',
    dataIndex: 'maxPercent',
    render: (maxPercent: string) => `${maxPercent}%`,
  },
  {title: '근거 조문', dataIndex: 'sourceArticle'},
]

const COLUMNS: TableColumnsType<LegalChangeRule> = [
  ...RULE_COLUMNS,
  {
    title: '바뀐 조문',
    dataIndex: 'changedArticles',
    render: (articles: string[]) => articles.join(', '),
  },
]

interface LegalChangeBodyProps {
  change: LegalChange
}

/** 개정 하나의 영향을 받는 규칙, 옛 조문과 새 조문, 원문 링크. */
const LegalChangeBody: FunctionComponent<LegalChangeBodyProps> = ({change}) => {
  const {rules, unlinkedRuleCount, previousEffectiveFrom, sourceUrl} = change
  const {isAbolished, isUpcoming, effectiveFrom} = change
  return (
    <div className='flex flex-col gap-3'>
      {isAbolished && (
        <Alert
          type='warning'
          showIcon
          title={`${effectiveFrom} ${isUpcoming ? '폐지될 예정입니다' : '폐지됐습니다'}. 대신 적용할 규정을 확인해야 합니다. 규칙의 수치와 종료일은 자동으로 바뀌지 않습니다.`}
        />
      )}
      {rules.length > 0 && (
        <Table
          scroll={{x: 680}}
          size='small'
          rowKey='ruleId'
          columns={isAbolished ? RULE_COLUMNS : COLUMNS}
          dataSource={rules}
          pagination={false}
        />
      )}
      {unlinkedRuleCount > 0 && (
        <Alert
          type='warning'
          showIcon
          title={`근거 조문과 연결되지 않은 규칙 ${unlinkedRuleCount}개는 이 개정으로 바뀌었는지 자동으로 확인하지 못했습니다. 원문에서 직접 확인해야 합니다.`}
        />
      )}
      {!isAbolished && <LegalChangeArticles change={change} />}
      <div className='flex flex-wrap items-center gap-3 secondary'>
        <Typography.Link href={sourceUrl} target='_blank' rel='noreferrer'>
          원문 보기
        </Typography.Link>
        <span>
          {isAbolished
            ? `폐지 전 마지막 시행일은 ${previousEffectiveFrom}입니다.`
            : `${previousEffectiveFrom} 시행본과 비교했습니다.`}{' '}
          적용 시점과 경과조치는 원문 부칙에서 확인해야 합니다.
        </span>
      </div>
    </div>
  )
}

export default LegalChangeBody
