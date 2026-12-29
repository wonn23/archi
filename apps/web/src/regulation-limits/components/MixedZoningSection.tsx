import type {
  MixedZoning,
  MixedZoningAreaLimit,
  MixedZoningBasis,
  MixedZoningLimit,
} from '@archi/types'
import {isEqual} from 'lodash'
import {memo} from 'react'
import {roundNumber} from '@/lib/roundNumber'
import {measured} from '@/regulation-limits/limitPresentation'
import {METRIC} from '@/regulation-limits/regulationReview'
import LawArticleLink from './LawArticleLink'

const defaultBasis = [
  {sourceTitle: '국토의 계획 및 이용에 관한 법률', sourceArticle: '제84조'},
  {
    sourceTitle: '국토의 계획 및 이용에 관한 법률 시행령',
    sourceArticle: '제94조',
  },
]

/** 추정 최소 부분은 API가 반올림 전에 선정한 지역만 표시한다. */
export const PartEstimate = ({
  data,
  name,
}: {
  data: MixedZoning
  name: string
}) => {
  const {parts, smallestPart} = data
  const part = parts.find(({zoningDistrictName}) => zoningDistrictName === name)
  if (!part) return null
  const {areaSqm, ratioPercent, geometryAreaSqm} = part
  const smallest = smallestPart?.zoningDistrictName === name
  const area = smallest ? smallestPart.areaSqm : (areaSqm ?? geometryAreaSqm)
  return (
    <div className='secondary flex flex-wrap items-baseline gap-x-3 gap-y-1'>
      {smallest && <span className='strong body-copy'>추정 최소 부분</span>}
      {area != null && (
        <span>
          {areaSqm == null ? '도형 면적' : '추정 편입면적'}{' '}
          {roundNumber(area, 4)}㎡
        </span>
      )}
      {ratioPercent != null && (
        <span>비율 {roundNumber(ratioPercent, 4)}%</span>
      )}
    </div>
  )
}

const areaText = (value: string | null) =>
  value === null ? '확인 필요' : measured(value, '㎡')

const AreaLimits = ({
  limits,
  zones,
}: {
  limits: MixedZoningAreaLimit[]
  zones: MixedZoning['parts']
}) => (
  <section className='surface min-w-0'>
    <div className='grid gap-3 p-4'>
      <h4 className='strong m-0'>용도지역별 상한 면적 · 참고</h4>
      <div className='limit-pair grid min-w-0 gap-4'>
        {limits.map(({metric, totalSqm}) => (
          <div key={metric} className='min-w-0'>
            <h5 className='strong m-0'>{METRIC[metric].area} 합계</h5>
            <div className='limit-number mt-1'>{areaText(totalSqm)}</div>
          </div>
        ))}
      </div>
      <div className='secondary'>
        용도지역별로 적용할 경우 부분마다 상한을 따로 확인하세요. 이 합계로
        충족·초과를 판정하지 않습니다.
      </div>
    </div>
    <div className='separated p-4'>
      <div className='limit-pair grid min-w-0 gap-4'>
        {limits.map(({metric, parts}) => (
          <div key={metric} className='min-w-0'>
            <h5 className='strong m-0'>{METRIC[metric].area}</h5>
            <dl className='mb-0 mt-3 grid gap-3'>
              {parts.map(({zoningDistrictName, maxAreaSqm}) => {
                const zone = zones.find(
                  (part) => part.zoningDistrictName === zoningDistrictName,
                )
                const rate = zone?.limits.find(
                  (item) => item.metric === metric,
                )?.limitPercent
                return (
                  <div key={zoningDistrictName}>
                    <dt>{zoningDistrictName}</dt>
                    <dd className='m-0 flex flex-wrap items-baseline gap-x-1'>
                      {zone?.areaSqm != null &&
                        rate != null &&
                        maxAreaSqm != null && (
                          <span className='secondary'>
                            {measured(zone.areaSqm, '㎡', 4)} × {rate}% ≈
                          </span>
                        )}
                      <strong className='limit-number'>
                        {areaText(maxAreaSqm)}
                      </strong>
                    </dd>
                  </div>
                )
              })}
            </dl>
          </div>
        ))}
      </div>
    </div>
  </section>
)

const WeightedFormula = ({
  limit,
  total,
  zones,
  siteArea,
}: {
  total?: string | null
  limit: MixedZoningLimit
  zones: MixedZoning['parts']
  siteArea: string | null
}) => {
  const {metric, limitPercent} = limit
  if (limitPercent == null || !siteArea || !zones.length) return null
  const terms = zones.map(({areaSqm, limits}) => {
    const rate = limits.find((item) => item.metric === metric)?.limitPercent
    return areaSqm == null || rate == null
      ? null
      : `${measured(areaSqm, '㎡', 4)} × ${rate}%`
  })
  if (terms.includes(null)) return null
  return (
    <div>
      <strong>{metric}</strong>
      <div className='secondary'>
        ({terms.join(' + ')}) ÷ {measured(siteArea, '㎡', 4)} ≈{' '}
        {measured(limitPercent, '%')}
      </div>
      {total != null && (
        <div className='secondary'>
          {METRIC[metric].area} · {measured(siteArea, '㎡', 4)} ×{' '}
          {measured(limitPercent, '%')} ≈{' '}
          <strong className='strong body-copy'>{areaText(total)}</strong>
        </div>
      )}
    </div>
  )
}

export const MixedBasisLinks = ({basis}: {basis?: MixedZoningBasis[]}) => (
  <div className='flex flex-wrap gap-x-4 gap-y-1'>
    {(basis?.length ? basis : defaultBasis).map(
      ({sourceTitle, sourceArticle}) => (
        <LawArticleLink
          key={`${sourceTitle}-${sourceArticle}`}
          title={sourceTitle}
          article={sourceArticle}
        />
      ),
    )}
  </div>
)

const MixedZoningSection = memo(
  ({
    zones,
    missingArea,
    averageLimits,
    areaLimits,
    siteArea,
  }: {
    zones: MixedZoning['parts']
    missingArea: boolean
    /** 가장 작은 부분이 330㎡ 이하일 때만 있다 */
    averageLimits?: MixedZoningLimit[] | null
    areaLimits?: MixedZoningAreaLimit[] | null
    siteArea: string | null
  }) => {
    if (averageLimits?.length) {
      return (
        <section className='surface min-w-0'>
          <div className='grid gap-3 p-4'>
            <h4 className='strong m-0'>대지 전체 상한 · 가중평균 참고</h4>
            <div className='limit-pair grid gap-4'>
              {averageLimits.map(({metric, limitPercent}) => {
                const total = areaLimits?.find(
                  (item) => item.metric === metric,
                )?.totalSqm
                return (
                  <div key={metric} className='grid gap-1'>
                    <div className='strong'>
                      {metric}{' '}
                      <span className='limit-number'>
                        {limitPercent == null
                          ? '한도 확인 필요'
                          : measured(limitPercent, '%')}
                      </span>
                    </div>
                    <div className='secondary flex flex-wrap items-baseline gap-x-2'>
                      {METRIC[metric].area}{' '}
                      <strong className='limit-number'>
                        {areaText(total ?? null)}
                      </strong>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          <div className='separated grid min-w-0 gap-3 p-4'>
            <div>
              추정 최소 부분이 330㎡ 이하로, 각 용도지역의 편입면적에 해당 상한
              비율을 곱한 뒤 합산해 전체 대지면적으로 나눕니다.
            </div>
            <div className='secondary flex flex-wrap gap-x-4 gap-y-1'>
              {zones.map(
                ({zoningDistrictName, areaSqm}) =>
                  areaSqm != null && (
                    <span key={zoningDistrictName}>
                      {zoningDistrictName} {measured(areaSqm, '㎡', 4)}
                    </span>
                  ),
              )}
            </div>
            {averageLimits.map((limit) => (
              <WeightedFormula
                key={limit.metric}
                limit={limit}
                zones={zones}
                total={
                  areaLimits?.find((item) => item.metric === limit.metric)
                    ?.totalSqm
                }
                siteArea={siteArea}
              />
            ))}
            <div className='caption secondary'>
              상한 면적은 반올림 전 가중평균 비율을 기준으로 합니다.
            </div>
          </div>
        </section>
      )
    }
    if (areaLimits?.some((item) => item.review))
      return <AreaLimits limits={areaLimits} zones={zones} />
    const hasParts = zones.length > 0
    return (
      <section className='flex flex-col gap-2'>
        <div className='strong'>복수 용도지역 · 지역별 일반 상한 참고</div>
        <div>
          {hasParts
            ? '도형 자료로 추정한 편입면적입니다. 결정도에서 용도지역·지구·구역 경계와 적용 기준을 확인하세요.'
            : '도형 자료가 없어 편입면적과 최소 부분을 확인할 수 없습니다. 결정도에서 각 부분의 면적과 예외를 확인하세요.'}
        </div>
        {hasParts && (
          <div className='caption secondary'>
            브이월드 연속지적도·용도지역 도형 기준으로 측량 면적과 다를 수
            있습니다.
          </div>
        )}

        {hasParts && missingArea && (
          <div>대지면적이 없어 도형 면적을 표시합니다.</div>
        )}
        {!!areaLimits?.length && (
          <AreaLimits limits={areaLimits} zones={zones} />
        )}
      </section>
    )
  },
  isEqual,
)

export default MixedZoningSection
