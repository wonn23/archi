import type {
  MixedZoning,
  MixedZoningAreaLimit,
  MixedZoningBasis,
  MixedZoningLimit,
} from '@archi/types'
import {isEqual} from 'lodash'
import {memo} from 'react'
import {roundNumber} from '@/lib/roundNumber'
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
  value === null ? '확인 필요' : `${roundNumber(value)}㎡`

/** 각각 적용할 때는 부분별 상한과 합계를, 가중평균할 때는 합계만 보여 준다. */
const AreaLimits = ({limits}: {limits: MixedZoningAreaLimit[]}) => {
  const separate = limits.some(({parts}) => parts.length > 0)
  return (
    <div className='flex flex-col gap-2'>
      {separate && (
        <div>
          <div className='strong'>각각 적용할 때의 상한 면적 · 참고</div>
          <div className='secondary'>
            추정 편입면적으로 계산했습니다. 합계 안이어도 부분마다 상한을 따로
            지켜야 합니다.
          </div>
        </div>
      )}
      <div className='limit-pair grid min-w-0 gap-3'>
        {limits.map(({metric, totalSqm, parts}) => (
          <dl key={metric} className='m-0 flex min-w-0 flex-col gap-1'>
            {parts.map(({zoningDistrictName, maxAreaSqm}) => (
              <div
                key={zoningDistrictName}
                className='flex flex-wrap justify-between gap-x-3'
              >
                <dt className='secondary'>{zoningDistrictName}</dt>
                <dd className='m-0'>{areaText(maxAreaSqm)}</dd>
              </div>
            ))}
            <div className='strong order-first flex flex-wrap justify-between gap-x-3'>
              <dt>
                {METRIC[metric].area}
                {separate && ' 합계'}
              </dt>
              <dd className='m-0'>{areaText(totalSqm)}</dd>
            </div>
          </dl>
        ))}
      </div>
    </div>
  )
}

const MixedZoningSection = memo(
  ({
    hasParts,
    missingArea,
    averageLimits,
    areaLimits,
    basis,
  }: {
    hasParts: boolean
    missingArea: boolean
    /** 가장 작은 부분이 330㎡ 이하일 때만 있다 */
    averageLimits?: MixedZoningLimit[] | null
    areaLimits?: MixedZoningAreaLimit[] | null
    basis?: MixedZoningBasis[]
  }) => {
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
        {averageLimits && (
          <div>
            <div>
              추정 최소 부분이 330㎡ 이하라 두 비율을 면적으로 가중평균합니다(법
              제84조 제1항).
            </div>
            <div className='strong mt-1 flex flex-wrap gap-x-4 gap-y-1'>
              {averageLimits.map(({metric, limitPercent}) => (
                <span key={metric}>
                  대지 전체 {metric}{' '}
                  {limitPercent === null
                    ? '한도 확인 필요'
                    : `${roundNumber(limitPercent)}% · 가중평균 참고`}
                </span>
              ))}
            </div>
          </div>
        )}
        {areaLimits && <AreaLimits limits={areaLimits} />}
        {hasParts && missingArea && (
          <div>대지면적이 없어 도형 면적을 표시합니다.</div>
        )}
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
      </section>
    )
  },
  isEqual,
)

export default MixedZoningSection
