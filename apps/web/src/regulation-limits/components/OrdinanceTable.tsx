import {RightOutlined} from '@ant-design/icons'
import type {
  BuildingOrdinanceClauseRow,
  ParkingRequirementRuleRow,
  RegulationLimitRuleRow,
  RuleRow,
} from '@archi/types'
import {Button, Empty, Table} from 'antd'
import type {ColumnsType, ColumnType} from 'antd/es/table'
import {type ReactNode, useRef, useState} from 'react'
import {Link} from 'react-router'
import {ADMIN_TOOLS, sourceReviewPath} from '@/admin/adminRoutes'
import {useRuleSetsQuery} from '@/rule-sets/ruleSets.queries'
import {useMobile} from '@/components/useMobile'
import {compareArticles} from '@/regulation-limits/articleOrder'
import {clauseLabel} from '@/regulation-limits/clauseFilters'
import {formatArticle} from '@/regulation-limits/lawLink'
import LawArticleLink from './LawArticleLink'
import OrdinanceDrawer from './OrdinanceDrawer'

type Row =
  | RegulationLimitRuleRow
  | BuildingOrdinanceClauseRow
  | ParkingRequirementRuleRow
  | RuleRow

interface OrdinanceTableProps<T extends Row> {
  rows: T[]
  itemName: '규칙' | '조문' | '기준'
  columns: ColumnsType<T>
  summary: ColumnType<T>
  page: number
  onPageChange: (page: number) => void
  renderEvidence: (row: T) => ReactNode
}

const ReviewLink = ({row}: {row: Row}) => {
  const {jurisdiction} = row
  const source = 'ordinanceTitle' in row ? row.ordinanceTitle : row.sourceTitle
  const {data} = useRuleSetsQuery()
  const type =
    'ordinanceTitle' in row
      ? '높이제한'
      : 'zoningDistrict' in row
        ? '건폐율용적률'
        : '부설주차장'
  const target = data?.find(
    (item) =>
      item.jurisdiction === jurisdiction &&
      item.type === type &&
      item.sourceTitles.includes(source),
  )
  const id = 'ruleSetId' in row ? row.ruleSetId : target?.id
  const search = new URLSearchParams({source, jurisdiction})
  const direct = id && source
  return (
    <Link
      className='accent strong inline-flex min-h-11 items-center gap-1'
      to={
        direct
          ? sourceReviewPath(id, source)
          : ADMIN_TOOLS.ruleSets.to + '?' + search
      }
    >
      {direct ? '이 조례·법령 검수하기' : '규칙 검수 목록에서 찾기'}
      <RightOutlined aria-hidden='true' />
    </Link>
  )
}

const articleOf = (row: Row) =>
  'article' in row ? row.article : row.sourceArticle

const articleLink = (row: Row) => {
  if ('ordinanceTitle' in row) {
    const {ordinanceTitle, article, promulgationNo, sourceUrl} = row
    return (
      <LawArticleLink
        title={ordinanceTitle}
        article={article}
        isOrdinance
        promulgationNo={promulgationNo}
        hideTitle
        sourceUrl={sourceUrl}
      />
    )
  }
  const {sourceTitle, sourceArticle, authorityLevel, sourceUrl} = row
  return (
    <LawArticleLink
      title={sourceTitle}
      article={sourceArticle}
      isOrdinance={authorityLevel === '조례'}
      promulgationNo={'promulgationNo' in row ? row.promulgationNo : undefined}
      hideTitle
      sourceUrl={sourceUrl}
    />
  )
}

const subjectOf = (row: Row) => {
  if ('ruleSetId' in row) {
    const {sourceTitle, category, uses} = row
    return `${sourceTitle} ${category} ${uses[0] ?? ''}`
  }
  if ('uses' in row) {
    const {region, uses, sourceTitle} = row
    return `${sourceTitle} ${region} ${uses[0] ?? ''}`
  }
  if ('zoningDistrict' in row) {
    const {zoningDistrict, metric} = row
    return `${zoningDistrict} ${metric}`
  }
  const {ordinanceTitle, metric, kind} = row
  return `${ordinanceTitle} ${clauseLabel(metric)} ${clauseLabel(kind)}`
}

/** 정렬·페이지·스크롤 위치를 보존한 채 선택한 행의 근거만 열고 닫는다. */
const OrdinanceTable = <T extends Row>({
  rows,
  itemName,
  columns,
  summary,
  page,
  onPageChange,
  renderEvidence,
}: OrdinanceTableProps<T>) => {
  const mobile = useMobile()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const selected = rows.find(({id}) => id === selectedId)
  const authority =
    selected && 'authorityLevel' in selected ? selected.authorityLevel : '조례'
  // 화면 폭이 바뀌면 상세 버튼이 다른 열에 다시 생기므로 현재 행의 버튼으로 복귀한다.
  const selectedButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null)
  const detail = (row: T) => {
    const {id, jurisdiction, effectiveFrom} = row
    const article = formatArticle(articleOf(row))
    return (
      <Button
        ref={selectedId === id ? selectedButton : undefined}
        type='link'
        className='px-1 max-[841px]:min-h-11'
        aria-label={`${jurisdiction} ${subjectOf(row)} ${article} ${effectiveFrom} 시행 근거 보기`}
        aria-haspopup='dialog'
        aria-expanded={open && selectedId === id}
        onClick={() => {
          setSelectedId(id)
          setOpen(true)
        }}
      >
        근거 보기
        <RightOutlined aria-hidden='true' />
      </Button>
    )
  }

  const article: ColumnType<T> = {
    title: '근거 조문',
    key: 'sourceArticle',
    sorter: (a, b) => compareArticles(articleOf(a), articleOf(b)),
    width: mobile ? 108 : 154,
    align: mobile ? 'center' : 'start',
    render: (_, row) =>
      mobile ? (
        <div className='flex flex-col items-center gap-1'>
          {articleLink(row)}
          {detail(row)}
        </div>
      ) : (
        articleLink(row)
      ),
  }
  const action: ColumnType<T> = {
    title: '상세',
    key: 'detail',
    fixed: 'end',
    width: 104,
    align: 'center',
    render: (_, row) => detail(row),
  }

  return (
    <>
      <Table<T>
        rowKey='id'
        size='small'
        classNames={{
          header: {cell: 'rule-heading'},
          body: {cell: 'rule-cell'},
          content: 'min-[841px]:scroll-pe-[104px]',
        }}
        columns={mobile ? [summary, article] : [...columns, article, action]}
        dataSource={rows}
        tableLayout='fixed'
        scroll={mobile ? undefined : {x: 888}}
        rowClassName={({id}) =>
          open && id === selectedId ? 'rule-selected' : ''
        }
        locale={{
          emptyText: (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={`선택한 조건에 맞는 ${itemName}이 없습니다.`}
            />
          ),
        }}
        pagination={{
          current: page,
          onChange: onPageChange,
          defaultPageSize: 50,
          showSizeChanger: {'aria-label': `페이지당 ${itemName} 수`},
          pageSizeOptions: [20, 50, 100, 200],
          simple: mobile ? {readOnly: true} : false,
          showLessItems: true,
          hideOnSinglePage: rows.length <= 20,
          placement: [mobile ? 'bottomCenter' : 'bottomEnd'],
        }}
      />
      <OrdinanceDrawer
        title={`${authority} 근거 대조`}
        open={open && !!selected}
        onClose={() => setOpen(false)}
        onAfterClose={() => selectedButton.current?.focus()}
      >
        {selected && (
          <>
            <ReviewLink row={selected} />
            {renderEvidence(selected)}
          </>
        )}
      </OrdinanceDrawer>
    </>
  )
}

export default OrdinanceTable
