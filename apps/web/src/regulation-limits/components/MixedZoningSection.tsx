import type {
  MixedZoning,
  MixedZoningLimit,
  MixedZoningMethod,
  RegulationLimitMetric,
} from '@archi/types'
import {Alert, Table, Tag, Typography} from 'antd'
import type {FunctionComponent} from 'react'
import {roundNumber} from '@/lib/roundNumber'
import LawArticleLink from '@/regulation-limits/components/LawArticleLink'

interface MixedZoningRow {
  key: string
  name: string
  areaSqm: string | null
  ratioPercent: string | null
  limits: MixedZoningLimit[]
}

const METHOD: Record<MixedZoningMethod, {label: string; color: string}> = {
  가중평균: {label: '가중평균', color: 'blue'},
  각각적용: {label: '각각 적용', color: 'blue'},
  확인필요: {label: '확인 필요', color: 'warning'},
}

const valueText = (value: string | null | undefined, unit: string): string =>
  value ? `${roundNumber(value)}${unit}` : '-'

/** 용도지역별 부분에, 가중평균이면 대지 전체 행을 더한다. */
const toRows = (data: MixedZoning): MixedZoningRow[] => {
  const {parts, weightedAverage, registerAreaSqm, method} = data
  const rows = parts.map((part): MixedZoningRow => {
    const {zoningDistrictName, areaSqm, ratioPercent, limits} = part
    return {
      key: zoningDistrictName,
      name: zoningDistrictName,
      areaSqm,
      ratioPercent,
      limits,
    }
  })
  if (!weightedAverage) return rows
  return [
    ...rows,
    {
      key: '대지 전체',
      name:
        method === '확인필요'
          ? '대지 전체(가중평균일 때)'
          : '대지 전체(가중평균)',
      areaSqm: registerAreaSqm,
      ratioPercent: null,
      limits: weightedAverage,
    },
  ]
}

const limitColumns = (metric: RegulationLimitMetric, areaTitle: string) => {
  const find = ({limits}: MixedZoningRow) =>
    limits.find((limit) => limit.metric === metric)
  return [
    {
      title: metric,
      align: 'right' as const,
      render: (_: unknown, row: MixedZoningRow) => {
        const limit = find(row)
        return `${valueText(limit?.limitPercent, '%')}${limit?.isReferenceOnly ? '(참고)' : ''}`
      },
    },
    {
      title: areaTitle,
      align: 'right' as const,
      render: (_: unknown, row: MixedZoningRow) =>
        valueText(find(row)?.maxAreaSqm, '㎡'),
    },
  ]
}

/** 둘 이상의 용도지역에 걸친 대지의 적용 방식과 용도지역별 면적·건폐율·용적률. 수치는 화면에서만 반올림한다. */
const MixedZoningSection: FunctionComponent<{data: MixedZoning}> = ({data}) => {
  const {method, methodReason, reasons, basis} = data
  return (
    <section className='flex flex-col gap-2'>
      <div className='flex items-center gap-2'>
        <span className='text-base font-semibold'>
          용도지역별 건폐율·용적률
        </span>
        <Tag color={METHOD[method].color}>{METHOD[method].label}</Tag>
      </div>
      <Typography.Text>{methodReason}</Typography.Text>
      <Table<MixedZoningRow>
        size='small'
        bordered
        pagination={false}
        scroll={{x: 'max-content'}}
        dataSource={toRows(data)}
        columns={[
          {title: '용도지역', dataIndex: 'name'},
          {
            title: '면적',
            align: 'right',
            render: (_, {areaSqm}) => valueText(areaSqm, '㎡'),
          },
          {
            title: '비율',
            align: 'right',
            render: (_, {ratioPercent}) => valueText(ratioPercent, '%'),
          },
          ...limitColumns('건폐율', '건축면적 상한'),
          ...limitColumns('용적률', '연면적 상한(용적률 산정용)'),
        ]}
      />
      <Alert
        type='warning'
        showIcon
        title='확인이 필요한 사유'
        description={
          <ul className='m-0 pl-5'>
            {reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        }
      />
      <div className='flex flex-wrap gap-x-4 gap-y-1'>
        <Typography.Text type='secondary'>근거</Typography.Text>
        {basis.map(({sourceTitle, sourceArticle}) => (
          <LawArticleLink
            key={`${sourceTitle}-${sourceArticle}`}
            title={sourceTitle}
            article={sourceArticle}
          />
        ))}
      </div>
    </section>
  )
}

export default MixedZoningSection
