import {ExclamationCircleOutlined, RightOutlined} from '@ant-design/icons'
import type {RegulationLimitRuleRow} from '@archi/types'
import {Button, Empty, Table} from 'antd'
import type {ColumnsType, ColumnType} from 'antd/es/table'
import {useState} from 'react'
import {useMobile} from '@/components/useMobile'
import {compareArticles} from '@/regulation-limits/articleOrder'
import {formatArticle} from '@/regulation-limits/lawLink'
import LawArticleLink from './LawArticleLink'
import RegulationLimitRuleDrawer from './RegulationLimitRuleDrawer'

interface RegulationLimitRulesTableProps {
  rules: RegulationLimitRuleRow[]
  page: number
  onPageChange: (page: number) => void
}

const conditions = ({conditionNote, provisos}: RegulationLimitRuleRow) => {
  if (!conditionNote && !provisos.length) return null
  return (
    <span
      className='review-chip inline-flex items-center gap-1 px-2 py-0.5'
      data-tone='warning'
    >
      <ExclamationCircleOutlined aria-hidden='true' />
      <span>
        {conditionNote && '조건 있음'}
        {conditionNote && provisos.length > 0 && ' · '}
        {provisos.length > 0 && `단서 ${provisos.length}건`}
      </span>
    </span>
  )
}

const article = {
  title: '근거 조문',
  key: 'sourceArticle',
  sorter: (a, b) => compareArticles(a.sourceArticle, b.sourceArticle),
  render: (_, {sourceTitle, sourceArticle, authorityLevel, sourceUrl}) => (
    <LawArticleLink
      title={sourceTitle}
      article={sourceArticle}
      isOrdinance={authorityLevel === '조례'}
      hideTitle
      fallbackUrl={sourceUrl}
    />
  ),
} satisfies ColumnType<RegulationLimitRuleRow>

const region = ({
  jurisdiction,
  authorityLevel,
  effectiveFrom,
}: RegulationLimitRuleRow) => (
  <div className='flex flex-col gap-0.5'>
    <span className='strong'>{jurisdiction}</span>
    <span className='caption secondary'>
      {authorityLevel} · {effectiveFrom} 시행
    </span>
  </div>
)

const RegulationLimitRulesTable = ({
  rules,
  page,
  onPageChange,
}: RegulationLimitRulesTableProps) => {
  const mobile = useMobile()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const selected = rules.find(({id}) => id === selectedId)
  const detail = ({
    id,
    jurisdiction,
    zoningDistrict,
    metric,
    sourceArticle,
    effectiveFrom,
  }: RegulationLimitRuleRow) => (
    <Button
      type='link'
      className='px-1 max-[841px]:min-h-11'
      aria-label={`${jurisdiction} ${zoningDistrict} ${metric} ${formatArticle(sourceArticle)} ${effectiveFrom} 시행 근거 보기`}
      aria-haspopup='dialog'
      aria-expanded={open && selectedId === id}
      onClick={({currentTarget}) => {
        currentTarget.focus({preventScroll: true})
        setSelectedId(id)
        setOpen(true)
      }}
    >
      근거 보기
      <RightOutlined aria-hidden='true' />
    </Button>
  )

  const columns: ColumnsType<RegulationLimitRuleRow> = [
    {
      title: '지자체',
      dataIndex: 'jurisdiction',
      render: (_, rule) => region(rule),
    },
    {title: '용도지역', dataIndex: 'zoningDistrict', width: 150},
    {title: '항목', dataIndex: 'metric', width: 68},
    {
      title: '상한',
      dataIndex: 'maxPercent',
      width: 80,
      align: 'right',
      render: (value: string) => (
        <span className='accent strong'>{value}%</span>
      ),
    },
    {
      title: '하한',
      dataIndex: 'minPercent',
      width: 72,
      align: 'right',
      render: (value: string | null) => (value === null ? '—' : `${value}%`),
    },
    {
      title: '조건·단서',
      key: 'conditions',
      width: 106,
      align: 'center',
      render: (_, rule) => conditions(rule) ?? '—',
    },
    {...article, width: 154},
    {
      title: '상세',
      key: 'detail',
      fixed: 'end',
      width: 104,
      align: 'center',
      render: (_, rule) => detail(rule),
    },
  ]

  // 좁은 화면에서도 조문 정렬과 대조 버튼을 같은 행에서 쓴다.
  const compactColumns: ColumnsType<RegulationLimitRuleRow> = [
    {
      title: '지자체 · 용도지역',
      key: 'summary',
      render: (_, rule) => {
        const {zoningDistrict, metric, maxPercent, minPercent} = rule
        return (
          <div className='flex flex-col items-start gap-1'>
            {region(rule)}
            <span>{zoningDistrict}</span>
            <div className='flex flex-wrap gap-x-2'>
              <span>{metric}</span>
              <span className='accent strong'>상한 {maxPercent}%</span>
              {minPercent !== null && <span>하한 {minPercent}%</span>}
            </div>
            {conditions(rule)}
          </div>
        )
      },
    },
    {
      ...article,
      width: 108,
      align: 'center',
      render: (value, rule) => (
        <div className='flex flex-col items-center gap-1'>
          {article.render(value, rule)}
          {detail(rule)}
        </div>
      ),
    },
  ]

  return (
    <>
      <Table
        rowKey='id'
        size='small'
        classNames={{
          header: {cell: 'rule-heading'},
          body: {cell: 'rule-cell'},
          content: 'min-[841px]:scroll-pe-[104px]',
        }}
        columns={mobile ? compactColumns : columns}
        dataSource={rules}
        tableLayout='fixed'
        scroll={mobile ? undefined : {x: 888}}
        rowClassName={({id}) =>
          open && id === selectedId ? 'rule-selected' : ''
        }
        locale={{
          emptyText: (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description='선택한 조건에 맞는 규칙이 없습니다.'
            />
          ),
        }}
        pagination={{
          current: page,
          onChange: onPageChange,
          defaultPageSize: 50,
          showSizeChanger: {'aria-label': '페이지당 규칙 수'},
          pageSizeOptions: [20, 50, 100, 200],
          simple: mobile ? {readOnly: true} : false,
          showLessItems: true,
          hideOnSinglePage: rules.length <= 20,
          placement: [mobile ? 'bottomCenter' : 'bottomEnd'],
        }}
      />
      <RegulationLimitRuleDrawer
        open={open}
        rule={selected}
        onClose={() => setOpen(false)}
      />
    </>
  )
}

export default RegulationLimitRulesTable
