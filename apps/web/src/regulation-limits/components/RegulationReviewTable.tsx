import type {
  RegulationLimitBasis,
  RegulationLimits,
  RegulationLimitStatus,
} from '@archi/types'
import {Alert, Descriptions, Table, Tag, Typography} from 'antd'
import type {FunctionComponent} from 'react'
import {roundNumber} from '@/lib/roundNumber'
import LawArticleLink from '@/regulation-limits/components/LawArticleLink'
import MixedZoningSection from '@/regulation-limits/components/MixedZoningSection'
import ProvisionRevisionNotice from '@/regulation-limits/components/ProvisionRevisionNotice'
import {provisoText} from '@/regulation-limits/provisoText'
import {
  METRIC,
  metricLimitText,
  type ReviewRow,
  toReviewRows,
  zoneNames,
} from '@/regulation-limits/regulationReview'

interface RegulationReviewTableProps {
  data: RegulationLimits
}

const STATUS: Record<RegulationLimitStatus, {label: string; color: string}> = {
  CONFIRMED: {label: '확정', color: 'success'},
  NEEDS_REVIEW: {label: '검토필요', color: 'warning'},
  MANUAL_REVIEW: {label: '수동검토', color: 'error'},
  UNDETERMINABLE: {label: '판단불가', color: 'default'},
}

export const RegulationStatusTag: FunctionComponent<{
  status: RegulationLimitStatus
}> = ({status}) => (
  <Tag color={STATUS[status].color}>{STATUS[status].label}</Tag>
)

/** 시행령·조례 열. 근거 규칙의 조문을 링크로 보여 준다. 없으면 '-'. */
const ArticleCell: FunctionComponent<{basis: RegulationLimitBasis[]}> = ({
  basis,
}) => {
  if (basis.length === 0) return <>-</>
  return (
    <div className='flex flex-col gap-1'>
      {basis.map((item) => (
        <div key={item.ruleId}>
          <LawArticleLink
            title={item.sourceTitle}
            article={item.sourceArticle}
            isOrdinance={item.authorityLevel === '조례'}
            fallbackUrl={item.sourceUrl}
          />
        </div>
      ))}
    </div>
  )
}

/** 내용 열. '○○지역 : N% 이하' 요약, 단서 안내, 근거 원문 발췌를 함께 보여 준다. */
const ContentCell: FunctionComponent<{row: ReviewRow}> = ({row}) => {
  const {summary, decree, ordinance} = row
  return (
    <div className='flex flex-col gap-1'>
      <span className='font-semibold'>∙ {summary}</span>
      {ordinance
        .flatMap(({provisos}) => provisos)
        .map((proviso) => (
          <Typography.Text key={proviso.condition} className='text-xs'>
            {provisoText(proviso)}
          </Typography.Text>
        ))}
      {[...decree, ...ordinance].map((item) => (
        <Typography.Text key={item.ruleId} type='secondary' className='text-xs'>
          [{item.authorityLevel === '시행령' ? '시행령' : '조례'}]{' '}
          {item.sourceText} ({item.effectiveFrom} 시행)
        </Typography.Text>
      ))}
    </div>
  )
}

/** 근거 조문이 바뀐 행 바로 아래에 옛 조문과 새 조문을 표 너비로 펼친다. '내용' 열은 좁아 나란히 읽기 어렵다. */
const RevisionRow: FunctionComponent<{row: ReviewRow}> = ({row}) => {
  const {decree, ordinance} = row
  return (
    <div className='flex flex-col gap-2'>
      {[...decree, ...ordinance].map((item) => (
        <ProvisionRevisionNotice
          key={item.ruleId}
          previousEffectiveFrom={item.effectiveFrom}
          revision={item.revision}
        />
      ))}
    </div>
  )
}

/** 한도를 확정값이 아니라 참고값으로 보여 주는 이유 */
const referenceText = ({isAbolished, isRevised}: ReviewRow): string => {
  if (isAbolished) return '폐지 전 수치 참고값(대신 적용할 규정 확인 필요)'
  if (isRevised) return '개정 전 수치 참고값(새 조문 확인 필요)'
  return '시행령 상한 참고값(조례 확인 필요)'
}

/** 비고 열. 적합 판정은 하지 않고 산출 상태와 검토 사유를 보여 준다. */
const RemarkCell: FunctionComponent<{row: ReviewRow}> = ({row}) => {
  const {status, isReferenceOnly, unapproved, reasons} = row
  return (
    <div className='flex flex-col gap-1'>
      <div>
        <RegulationStatusTag status={status} />
        {unapproved && <Tag className='ml-1'>실무자 승인 전</Tag>}
      </div>
      {isReferenceOnly && (
        <Typography.Text type='warning' className='text-xs'>
          {referenceText(row)}
        </Typography.Text>
      )}
      {reasons.map((reason) => (
        <Typography.Text key={reason} type='warning' className='text-xs'>
          {reason}
        </Typography.Text>
      ))}
    </div>
  )
}

/** 대지 정보만으로 산출한 건폐율·용적률 법정 한도를 법규검토서 형식(항목·법·시행령·규칙·조례·내용·비고)으로 보여 준다. */
const RegulationReviewTable: FunctionComponent<RegulationReviewTableProps> = ({
  data,
}) => {
  const {
    address,
    siteAreaSqm,
    siteAreaSource,
    referenceDate,
    metrics,
    siteReasons,
    mixedZoning,
  } = data
  const zones = zoneNames(data)
  const rows = toReviewRows(data)
  return (
    <div className='flex flex-col gap-4'>
      <Descriptions
        title='설계 개요'
        size='small'
        bordered
        column={1}
        items={[
          {label: '대지위치', children: address ?? '확인 못 함'},
          {
            label: '지역지구',
            children: zones.length > 0 ? zones.join(', ') : '확인 못 함',
          },
          {
            label: '대지면적',
            children: siteAreaSqm
              ? `${roundNumber(siteAreaSqm)}㎡(${siteAreaSource})`
              : '확인 못 함',
          },
          ...metrics.flatMap((metric) => [
            {
              label: METRIC[metric.metric].label,
              children: `법정: ${metricLimitText(metric)}`,
            },
            ...(metric.maxAreaSqm !== null
              ? [
                  {
                    label: METRIC[metric.metric].area,
                    children: `${roundNumber(metric.maxAreaSqm)}㎡`,
                  },
                ]
              : []),
          ]),
          {label: '법규 기준일', children: referenceDate},
        ]}
      />
      {mixedZoning && <MixedZoningSection data={mixedZoning} />}
      <Table<ReviewRow>
        size='small'
        bordered
        pagination={false}
        rowKey='key'
        dataSource={rows}
        expandable={{
          expandedRowKeys: rows
            .filter(({isRevised}) => isRevised)
            .map(({key}) => key),
          expandedRowRender: (row) => <RevisionRow row={row} />,
          showExpandColumn: false,
        }}
        columns={[
          {title: '항목', dataIndex: 'item', width: 160},
          {
            title: '법',
            width: 160,
            render: (_, {law}) => (
              <LawArticleLink title={law.title} article={law.article} />
            ),
          },
          {
            title: '시행령',
            width: 160,
            render: (_, {decree}) => <ArticleCell basis={decree} />,
          },
          // 건폐율·용적률은 시행규칙에 해당 조문이 없다.
          {title: '규칙', width: 70, render: () => '-'},
          {
            title: '조례',
            width: 160,
            render: (_, {ordinance}) => <ArticleCell basis={ordinance} />,
          },
          {title: '내용', render: (_, row) => <ContentCell row={row} />},
          {title: '비고', render: (_, row) => <RemarkCell row={row} />},
        ]}
      />
      {siteReasons.map((reason) => (
        <Alert key={reason} type='warning' showIcon title={reason} />
      ))}
    </div>
  )
}

export default RegulationReviewTable
