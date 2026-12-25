import type {RegulationLimitBasis, RegulationLimits} from '@archi/types'
import {groupBy} from 'lodash'
import ArchiAlert from '@/components/ArchiAlert'
import {roundNumber} from '@/lib/roundNumber'
import {provisoText} from '@/regulation-limits/provisoText'
import {
  METRIC,
  type ReviewRow,
  toReviewRows,
} from '@/regulation-limits/regulationReview'
import EvidenceDrawer from '@/review/components/EvidenceDrawer'
import ReviewStatusChip from '@/review/components/ReviewStatusChip'
import {limitStatus} from '@/review/reviewStatus'
import LawArticleLink from './LawArticleLink'
import MixedZoningSection from './MixedZoningSection'
import ProvisionRevisionNotice from './ProvisionRevisionNotice'

/** 비율과 해당 조문을 한 묶음으로 읽고, 시행본의 발췌문은 바로 열어 본다. */
const Basis = ({item}: {item: RegulationLimitBasis}) => {
  const {
    authorityLevel,
    minPercent,
    maxPercent,
    sourceTitle,
    sourceArticle,
    sourceUrl,
    jurisdiction,
    effectiveFrom,
    sourceText,
    revision,
    provisos,
  } = item
  return (
    <div className='flex min-w-0 flex-col gap-1'>
      <div className='flex flex-wrap items-baseline justify-between gap-x-2'>
        <span className='secondary'>
          {authorityLevel === '시행령' ? '시행령 위임 범위' : '조례 상한'}
        </span>
        <strong className='strong'>
          {minPercent !== null ? `${minPercent}% 이상 ` : ''}
          {maxPercent}% 이하
        </strong>
      </div>
      <LawArticleLink
        title={sourceTitle}
        article={sourceArticle}
        isOrdinance={authorityLevel === '조례'}
        fallbackUrl={sourceUrl}
      />
      <div className='flex flex-wrap items-center justify-between gap-1'>
        <span className='caption muted'>{effectiveFrom} 시행</span>
        <EvidenceDrawer
          title={sourceTitle}
          jurisdiction={jurisdiction}
          article={sourceArticle}
          effectiveFrom={effectiveFrom}
          url={sourceUrl}
          text={sourceText}
        />
      </div>
      {provisos.map((proviso) => (
        <span key={proviso.condition}>{provisoText(proviso)}</span>
      ))}
      <ProvisionRevisionNotice
        previousEffectiveFrom={effectiveFrom}
        revision={revision}
      />
    </div>
  )
}

const LimitColumn = ({
  row,
  siteArea,
}: {
  row: ReviewRow
  siteArea: string | null
}) => {
  const {
    metric,
    law,
    limitPercent,
    maxAreaSqm,
    status,
    isReferenceOnly,
    decree,
    ordinance,
    isAbolished,
    isRevised,
    unapproved,
    reasons,
  } = row
  const qualifier = isAbolished
    ? '폐지 전 참고'
    : isRevised
      ? '개정 전 참고'
      : '참고'
  // 원래 면적에 소수 셋째 자리 이하의 유효한 값이 있으면 반올림한 결과임을 알린다.
  const rounded = maxAreaSqm !== null && /\.\d{2}0*[1-9]/.test(maxAreaSqm)
  return (
    <section className='limit-column grid min-w-0 gap-y-3'>
      <div>
        <div className='flex flex-wrap items-center justify-between gap-1'>
          <h5 className='strong m-0'>{metric}</h5>
          <ReviewStatusChip status={limitStatus[status]} />
        </div>
        <div className='section-title strong mt-1'>
          {limitPercent === null ? '산출 불가' : `${limitPercent}% 이하`}
          {isReferenceOnly && (
            <span className='caption secondary ml-1'>({qualifier})</span>
          )}
        </div>
        {maxAreaSqm !== null && (
          <div className='secondary mt-1'>
            <div>{METRIC[metric].area}</div>
            {siteArea &&
              limitPercent !== null &&
              `${roundNumber(siteArea, 4)}㎡ × ${limitPercent}% ${rounded ? '≈' : '='} `}
            <strong className='strong body-copy'>
              {roundNumber(maxAreaSqm)}㎡
            </strong>
          </div>
        )}
      </div>
      {Object.entries({시행령: decree, 조례: ordinance}).map(
        ([name, items]) => (
          <div
            key={name}
            className='separated flex min-w-0 flex-col gap-3 pt-3'
          >
            {items.length === 0 && (
              <span className='secondary'>{name} 기준 확인 필요</span>
            )}
            {items.map((item) => (
              <Basis key={item.ruleId} item={item} />
            ))}
          </div>
        ),
      )}
      <div className='separated flex min-w-0 flex-col gap-1 pt-3'>
        <span className='secondary'>근거 법률</span>
        <LawArticleLink title={law.title} article={law.article} />
        {unapproved && <span className='caption muted'>실무자 승인 전</span>}
        {reasons.map((reason) => (
          <p key={reason} className='m-0'>
            {reason}
          </p>
        ))}
      </div>
    </section>
  )
}

/** 대지 조건과 공통 경고는 한 번만, 한도와 적용 근거는 같은 용도지역끼리 대조한다. */
const RegulationReviewTable = ({data}: {data: RegulationLimits}) => {
  const {
    address,
    siteAreaSqm,
    siteAreaSource,
    referenceDate,
    siteReasons,
    mixedZoning,
  } = data
  const zones = groupBy(toReviewRows(data), 'zoningDistrictName')
  return (
    <div className='limit-review flex min-w-0 flex-col gap-3'>
      <div className='secondary flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1'>
        <span>{address ?? '대지 위치 확인 필요'}</span>
        <span>
          {siteAreaSqm
            ? `대지 ${roundNumber(siteAreaSqm, 4)}㎡`
            : '대지면적 확인 필요'}
          {siteAreaSource && ` (${siteAreaSource})`}
        </span>
        <span className='caption'>법규 기준일 {referenceDate}</span>
      </div>
      {siteReasons.length > 0 && (
        <ArchiAlert
          type='warning'
          title='대지 조건 확인 필요'
          description={siteReasons}
        />
      )}
      {mixedZoning && <MixedZoningSection data={mixedZoning} />}
      {Object.keys(zones).length === 0 && (
        <span>용도지역을 확인할 수 없어 한도를 산출하지 못했습니다.</span>
      )}
      {Object.entries(zones).map(([name, rows]) => (
        <section className='surface min-w-0' key={name}>
          <h4 className='strong m-0 px-4 py-3'>{name}</h4>
          <div className='limit-pair grid min-w-0'>
            {rows.map((row) => (
              <LimitColumn key={row.key} row={row} siteArea={siteAreaSqm} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

export default RegulationReviewTable
