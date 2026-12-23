import LegalChangeArticles from '@/legal-changes/components/LegalChangeArticles'
import type {LegalChange, LegalChangeRule} from '@archi/types'
import {Alert, Table, type TableColumnsType, Typography} from 'antd'
import type {FunctionComponent} from 'react'

const COLUMNS: TableColumnsType<LegalChangeRule> = [
  {title: '용도지역', dataIndex: 'zoningDistrict'},
  {title: '항목', dataIndex: 'metric'},
  {
    title: '현재 규칙',
    dataIndex: 'maxPercent',
    render: (maxPercent: string) => `${maxPercent}%`,
  },
  {title: '근거 조문', dataIndex: 'sourceArticle'},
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
  return (
    <div className='flex flex-col gap-3'>
      {rules.length > 0 && (
        <Table
          size='small'
          rowKey='ruleId'
          columns={COLUMNS}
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
      <LegalChangeArticles change={change} />
      <div className='flex flex-wrap items-center gap-3 text-sm text-gray-500'>
        <Typography.Link href={sourceUrl} target='_blank' rel='noreferrer'>
          원문 보기
        </Typography.Link>
        <span>
          {previousEffectiveFrom} 시행본과 비교했습니다. 적용 시점과 경과조치는
          원문 부칙에서 확인해야 합니다.
        </span>
      </div>
    </div>
  )
}

export default LegalChangeBody
