import type {
  MixedZoning,
  MixedZoningLimit,
  MixedZoningMethod,
} from '@archi/types'
import {Tag, Typography} from 'antd'
import type {FunctionComponent} from 'react'
import ArchiAlert from '@/components/ArchiAlert'
import {roundNumber} from '@/lib/roundNumber'
import {METRIC} from '@/regulation-limits/regulationReview'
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
  const {parts, weightedAverage, siteAreaSqm, method} = data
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
      areaSqm: siteAreaSqm,
      ratioPercent: null,
      limits: weightedAverage,
    },
  ]
}

/** 둘 이상의 용도지역에 걸친 대지의 적용 방식과 용도지역별 면적·건폐율·용적률. 수치는 화면에서만 반올림한다. */
const MixedZoningSection: FunctionComponent<{data: MixedZoning}> = ({data}) => {
  const {method, methodReason, reasons, basis} = data
  return (
    <section className='flex flex-col gap-2'>
      <div className='flex flex-wrap items-center gap-2'>
        <span className='section-title strong'>용도지역별 건폐율·용적률</span>
        <Tag color={METHOD[method].color}>{METHOD[method].label}</Tag>
      </div>
      <Typography.Text>{methodReason}</Typography.Text>
      <dl className='surface m-0 px-3'>
        {toRows(data).map(({key, name, areaSqm, ratioPercent, limits}) => (
          <div key={key} className='separated grid gap-1 py-3'>
            <dt className='flex flex-wrap items-baseline justify-between gap-x-2'>
              <span className='strong'>{name}</span>
              <span className='secondary'>
                {valueText(areaSqm, '㎡')}
                {ratioPercent !== null && ` (${valueText(ratioPercent, '%')})`}
              </span>
            </dt>
            <dd className='m-0 grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-x-4 gap-y-1'>
              {(['건폐율', '용적률'] as const).map((metric) => {
                const limit = limits.find((item) => item.metric === metric)
                return (
                  <div key={metric}>
                    {metric}{' '}
                    <strong className='strong'>
                      {valueText(limit?.limitPercent, '%')}
                    </strong>
                    {limit?.isReferenceOnly && ' (참고)'}
                    <div className='secondary'>
                      {METRIC[metric].area} {valueText(limit?.maxAreaSqm, '㎡')}
                    </div>
                  </div>
                )
              })}
            </dd>
          </div>
        ))}
      </dl>
      {reasons.length > 0 && (
        <ArchiAlert
          type='warning'
          title='확인이 필요한 사유'
          description={reasons}
        />
      )}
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
