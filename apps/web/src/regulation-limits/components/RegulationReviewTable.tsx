import styles from './RegulationLimits.module.css'
import type {RegulationLimitBasis} from '@archi/types'
import {Typography} from 'antd'
import {groupBy, isEqual} from 'lodash'
import {memo} from 'react'
import type {LimitResult} from '@/regulation-limits/regulationLimits.queries'
import ArchiAlert from '@/components/ArchiAlert'
import DraftRulesAlert from '@/review/components/DraftRulesAlert'
import LawText from '@/land/components/LawText'
import {roundNumber} from '@/lib/roundNumber'
import {
  formatArticle,
  lawArticleUrl,
  spaceProvisions,
} from '@/regulation-limits/lawLink'
import {provisoText} from '@/regulation-limits/provisoText'
import {
  METRIC,
  isMixedSite,
  type ReviewRow,
  toReviewRows,
} from '@/regulation-limits/regulationReview'
import ReviewStatusChip from '@/review/components/ReviewStatusChip'
import {
  type LimitView,
  limitViews,
  measured,
  mixedDifference,
  planRateText,
  referenceText,
  registerNotice,
  siteAreaText,
} from '@/regulation-limits/limitPresentation'
import BasisPanel from './BasisPanel'
import AreaDifference from './AreaDifference'
import LawArticleLink from './LawArticleLink'
import MixedZoningSection, {
  MixedBasisLinks,
  PartEstimate,
} from './MixedZoningSection'
import ProvisionRevisionNotice from './ProvisionRevisionNotice'

/** 조문 제목 바로 아래에 해당 호의 발췌문을 두고 시행본 정보를 덧붙인다. */
const Basis = ({
  item,
  conditional,
}: {
  item: RegulationLimitBasis
  conditional: boolean
}) => {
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
  const {result, effectiveFrom: comparedDate} = revision
  const prior = result !== '변경없음'
  const isOrdinance = authorityLevel === '조례'
  const reference = {
    title: sourceTitle,
    article: sourceArticle,
    isOrdinance,
    sourceUrl,
  }
  const articleUrl = lawArticleUrl(reference)
  return (
    <div className='flex min-w-0 flex-col gap-1'>
      <div className='flex flex-wrap items-baseline justify-between gap-x-2'>
        <span className='secondary'>
          {authorityLevel === '시행령' ? '시행령 위임 범위' : '조례 상한'}
        </span>
        {conditional ? (
          <strong className='strong'>조건별 참고</strong>
        ) : (
          <strong className='strong'>
            {minPercent !== null ? `${minPercent}% 이상 ` : ''}
            {maxPercent}% 이하
          </strong>
        )}
      </div>
      <LawArticleLink {...reference} />
      {sourceText.trim() ? (
        <LawText text={sourceText} variant='body' />
      ) : (
        <span className='secondary'>발췌문이 없어 원문 확인이 필요합니다.</span>
      )}
      <div className='caption muted flex flex-wrap items-baseline gap-x-2 gap-y-1'>
        {jurisdiction && <span>{jurisdiction}</span>}
        <span>
          {prior ? '종전 시행일' : '시행일'} {effectiveFrom}
        </span>
        {/* 조 링크가 이미 그 시행본을 가리키면 원문 링크를 되풀이하지 않는다. */}
        {sourceUrl && articleUrl && !articleUrl.startsWith(sourceUrl) && (
          <Typography.Link
            className='caption'
            href={sourceUrl}
            target='_blank'
            rel='noreferrer'
          >
            시행본 원문 ↗
          </Typography.Link>
        )}
      </div>
      {prior && (
        <div className='secondary'>
          {result === '연결안됨'
            ? '조문 연결 안 됨 · 현행 기준 확인 필요'
            : result === '폐지됨'
              ? `폐지 시행일 ${comparedDate ?? '확인 필요'}`
              : `조문 ${result} · 대조 시행일 ${comparedDate ?? '확인 필요'}`}
        </div>
      )}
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

/** 비교와 차이는 응답값만 쓴다. 반올림한 산식은 등호로 표시하지 않는다. */
const Calculation = memo(
  ({
    view,
    siteArea,
    mixed = false,
  }: {
    mixed?: boolean
    view: LimitView
    siteArea: string | null
  }) => {
    const {
      title,
      rate,
      maximum,
      planArea,
      planRate,
      margin,
      status,
      headline,
      reasons,
    } = view
    const site = siteArea != null ? roundNumber(siteArea, 4) : null
    const percent = planRateText(view)
    return (
      <div className='flex min-w-0 flex-col gap-2'>
        <div className='flex flex-wrap items-center justify-between gap-1'>
          <h5 className='strong m-0'>{title}</h5>
          <ReviewStatusChip status={status} />
        </div>
        {!mixed && (
          <div className='section-title strong'>
            {rate != null ? `일반 상한 ${rate}%` : headline}
          </div>
        )}
        {maximum != null && site && rate != null && (
          <div className='secondary'>
            <div>{METRIC[title].area}</div>
            {site}㎡ × {rate}% {/\.\d{2}0*[1-9]/.test(maximum) ? '≈' : '='}{' '}
            <strong className={styles.limitNumber}>{measured(maximum, '㎡')}</strong>
          </div>
        )}
        {planArea != null && (
          <div className='secondary'>
            <div>
              계획 {title === '건폐율' ? '건축면적' : '용적률 산정용 연면적'}
            </div>
            {roundNumber(planArea, 4)}㎡
            {site && planRate != null && (
              <>
                {' '}
                × 100 ÷ {site}㎡{' '}
                {Number(percent.replace(/[,％%]/g, '')) === Number(planRate)
                  ? '='
                  : '≈'}{' '}
                <strong className={styles.limitNumber}>{percent}</strong>
              </>
            )}
          </div>
        )}
        {margin && <AreaDifference text={margin} status={status} />}
        {view.review?.rows.map(({name, planSqm, marginSqm}) => (
          <div key={name} className='separated grid gap-1 pt-2'>
            <strong>{name}</strong>
            <span className='secondary'>
              {planSqm == null
                ? '계획 면적 입력 필요'
                : `계획 ${measured(planSqm, '㎡', 4)}`}
            </span>
            {marginSqm != null && (
              <AreaDifference
                text={mixedDifference(marginSqm)!}
                status={
                  status === '적합' || status === '부적합'
                    ? marginSqm.startsWith('-')
                      ? '부적합'
                      : '적합'
                    : status
                }
                showStatus={status === '적합' || status === '부적합'}
              />
            )}
          </div>
        ))}

        {reasons.map((reason) => (
          <p key={reason} className='secondary m-0'>
            {spaceProvisions(reason)}
          </p>
        ))}
      </div>
    )
  },
  isEqual,
)

// 면적마다 새 응답 객체가 오므로, 근거와 시행본의 내용이 바뀔 때만 조문을 다시 그린다.
const LegalBasis = memo(
  ({
    law,
    decree,
    ordinance,
    unapproved,
    draft,
    conditional,
  }: Pick<
    ReviewRow,
    'law' | 'decree' | 'ordinance' | 'unapproved' | 'draft'
  > & {
    conditional: boolean
  }) => (
    <>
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
              <Basis
                key={item.ruleId}
                item={item}
                conditional={name === '조례' && conditional}
              />
            ))}
          </div>
        ),
      )}
      <div className='separated flex min-w-0 flex-col gap-1 pt-3'>
        <span className='secondary'>근거 법률</span>
        <LawArticleLink title={law.title} article={law.article} />
        {unapproved && (
          <span className='caption muted'>
            {draft ? '원문 확인 전' : '실무자 승인 전'}
          </span>
        )}
      </div>
    </>
  ),
  isEqual,
)

const LimitColumn = ({
  row,
  mixed,
  pendingArea,
}: {
  pendingArea?: boolean
  row: ReviewRow
  mixed: boolean
}) => {
  const {metric, law, decree, ordinance, unapproved, draft, candidates} = row
  return (
    <section className={`${styles.limitColumn} grid min-w-0 gap-y-3`}>
      <div>
        <h5 className='strong m-0'>{metric}</h5>
        {mixed && (
          <div className='strong mt-1'>
            {pendingArea ? '조회 중' : referenceText(row)}
          </div>
        )}
        {[...new Set(candidates.map(({sourceArticle}) => sourceArticle))].map(
          (article) => (
            <div key={article} className='caption secondary mt-1'>
              {candidates
                .filter(({sourceArticle}) => sourceArticle === article)
                .map(({condition}) => condition)
                .join(' · ')}{' '}
              근거 {formatArticle(article)}
            </div>
          ),
        )}
      </div>
      <LegalBasis
        law={law}
        decree={decree}
        ordinance={ordinance}
        unapproved={unapproved}
        draft={draft}
        conditional={candidates.length > 0}
      />
    </section>
  )
}

interface ReviewTableProps {
  data: LimitResult
  characteristic?: string
  views?: LimitView[]
}

const RegulationReviewTable = ({
  data,
  characteristic,
  views = limitViews(data),
}: ReviewTableProps) => {
  const {
    address,
    siteAreaSqm,
    siteAreaSource,
    referenceDate,
    siteReasons,
    siteNotes = [],
    mixedZoning,
    mixedBasis,
    usesDraftRules,
    pending,
  } = data
  const mixed = isMixedSite(data)
  const zones = groupBy(toReviewRows(data), 'zoningDistrictName')
  const common = views[0].reasons.filter((reason) =>
    views[1].reasons.includes(reason),
  )
  // 구 응답에 남은 자동 계산 안내만 생략하고 도형 오차·누락 등 확인 사유는 유지한다.
  const geometryReasons = (
    pending?.siteArea ? [] : (mixedZoning?.reasons ?? [])
  ).filter(
    (reason) =>
      !reason.endsWith('가중평균을 구하지 못했습니다.') &&
      !reason.endsWith('부분 면적과 가중평균은 구하지 않았습니다.') &&
      reason !==
        '부분 면적은 브이월드 연속지적도·용도지역 도형으로 추정한 값입니다. 측량 면적과 다를 수 있으니 확인해야 합니다.',
  )
  const reasons = [...new Set([...siteReasons, ...geometryReasons, ...common])]
  const notes = [...new Set(siteNotes)].filter(
    (note) =>
      !reasons.includes(note) &&
      !(siteAreaSource === '토지대장' && note === registerNotice),
  )
  const metrics = views.map((view) => ({
    ...view,
    reasons: view.reasons.filter(
      (reason) => !reasons.includes(reason) && !notes.includes(reason),
    ),
  }))
  const weighted =
    mixed && !pending?.siteArea && !!mixedZoning?.averageLimits?.length
  const calculations = (
    <div className={`${styles.limitPair} grid min-w-0 gap-3`}>
      {metrics.map((view) => (
        <section
          key={view.title}
          aria-label={view.title + ' 계산 결과'}
          className='surface min-w-0 p-3 min-[841px]:p-4'
        >
          <Calculation view={view} siteArea={siteAreaSqm} mixed={mixed} />
        </section>
      ))}
    </div>
  )
  const zoneCards = Object.entries(zones).map(([name, rows]) => {
    const basis = (
      <div className={`${styles.limitPair} grid min-w-0`}>
        {rows.map((row) => (
          <LimitColumn
            key={row.key}
            row={row}
            pendingArea={pending?.siteArea}
            mixed={mixed}
          />
        ))}
      </div>
    )
    if (!mixed)
      return (
        <section key={name} className='grid min-w-0 gap-3'>
          <h4 className='strong m-0'>{name}</h4>
          {calculations}
          <div className='surface min-w-0'>
            <BasisPanel label='건폐율·용적률 법적 근거' forceRender standalone>
              {basis}
            </BasisPanel>
          </div>
        </section>
      )
    return (
      <section className='surface min-w-0' key={name}>
        <div className='flex flex-wrap items-baseline justify-between gap-2 px-4 py-3'>
          <h4 className='strong m-0'>{name}</h4>
          {mixedZoning && !pending?.siteArea && (
            <PartEstimate data={mixedZoning} name={name} />
          )}
        </div>
        {basis}
      </section>
    )
  })
  const comparing =
    metrics.some((item) => item.review) ||
    (!!pending?.metrics.length &&
      !pending.siteArea &&
      !!mixedZoning?.areaLimits?.length)
  const held = metrics.some(
    (item) => item.status === '확인 필요' || item.status === '직접 판단',
  )
  const notices =
    weighted || comparing
      ? [
          ...new Set([
            '브이월드 도형으로 추정한 면적입니다. 결정도에서 경계와 예외를 확인하세요. 일반 상한과 비교한 결과이며 인허가 판정이 아닙니다.',
            ...(held ? ['확인 필요 항목은 면적 차이만 참고하세요.'] : []),
            ...reasons.filter(
              (reason) =>
                reason !==
                '대지가 둘 이상의 용도지역에 걸칩니다. 결정도에서 각 부분의 면적과 예외를 확인하세요(법 제84조, 영 제94조 330㎡ 기준).',
            ),
            ...notes,
            ...(!comparing ? metrics : []).flatMap(({title, reasons}) =>
              reasons.map((reason) => `${title} · ${reason}`),
            ),
          ]),
        ]
      : reasons
  return (
    <div className={`${styles.limitReview} flex min-w-0 flex-col gap-3`}>
      <div className='secondary flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1'>
        <span>{address ?? '대지 위치 확인 필요'}</span>
        <span className='caption'>법규 기준일 {referenceDate}</span>
        <span className='w-full'>
          대지 {siteAreaText(data, characteristic)}
        </span>
      </div>
      {usesDraftRules && <DraftRulesAlert />}
      {notices.length > 0 && (
        <ArchiAlert
          type={comparing && !held ? 'info' : 'warning'}
          title={
            comparing && !held
              ? '일반 상한 비교 안내'
              : weighted
                ? '가중평균 적용 조건 확인 필요'
                : '대지 조건 확인 필요'
          }
          description={notices}
        />
      )}
      {mixed && (
        <MixedZoningSection
          key={`zones-${data.pnu}`}
          siteArea={siteAreaSqm}
          zones={mixedZoning?.parts ?? []}
          missingArea={!pending?.siteArea && mixedZoning?.siteAreaSqm == null}
          averageLimits={pending?.siteArea ? null : mixedZoning?.averageLimits}
          areaLimits={pending?.siteArea ? null : mixedZoning?.areaLimits}
        />
      )}
      {(!weighted || comparing) &&
        (!Object.keys(zones).length || mixed) &&
        calculations}
      {mixed ? (
        <div className='surface min-w-0' key={data.pnu}>
          <BasisPanel
            label='건폐율·용적률 법적 근거'
            standalone
            forceRender={!weighted && !mixedZoning?.areaLimits?.length}
          >
            <MixedBasisLinks
              basis={mixedBasis?.length ? mixedBasis : mixedZoning?.basis}
            />
            {zoneCards}
          </BasisPanel>
        </div>
      ) : (
        zoneCards
      )}
      {!weighted && !comparing && (
        <ArchiAlert
          type='info'
          title={mixed ? '지역별 상한 면적 안내' : '일반 상한 비교 안내'}
          description={[
            mixed
              ? '지역별 환산 면적을 합산한 뒤 반올림하므로 표시된 수치의 합과 차이가 날 수 있습니다. 개별 고시와 특례, 배치·일조·주차 조건에 따라 실제 설계 가능 규모는 달라질 수 있습니다.'
              : '표시한 대지면적과 계획값을 기준으로 용도지역별 일반 상한만 비교합니다. 충족·초과는 인허가 판단이 아닙니다. 개별 고시나 특례에 따라 적용 기준이 달라질 수 있습니다. 최대 환산 면적은 배치·일조·주차 등을 반영한 실제 설계 가능 규모와 다를 수 있습니다.',
            ...notes,
          ]}
        />
      )}
    </div>
  )
}

export default RegulationReviewTable
