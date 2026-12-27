import type {HeightRegulations, RegulationLimits} from '@archi/types'
import {Button, Modal, Radio, Select} from 'antd'
import {uniq} from 'lodash'
import {type ReactNode, useId, useMemo, useState} from 'react'
import ArchiAlert from '@/components/ArchiAlert'
import NumberInput from '@/components/NumberInput'
import {useHeightRegulationsQuery} from '@/height-regulations/heightRegulations.queries'
import LandUseActivitySelect from '@/land/components/LandUseActivitySelect'
import {areaText, percentText} from '@/massing/format'
import {
  confirmDraft,
  CUSTOM,
  draftErrors,
  foundLimit,
  type HeightDraft,
  heightChoice,
  type LimitContext,
  type LimitDraft,
  type MetricDraft,
  metricValue,
  NONE,
  selectedZone,
  withZone,
} from '@/massing/limitDraft'
import {
  type ConfirmedLimits,
  decreeZones,
  foundHeights,
  type FoundHeight,
  type FoundMetric,
  foundZones,
} from '@/massing/massingLimits'
import {isMixedSite} from '@/regulation-limits/regulationReview'
import {useRegulationLimitRulesQuery} from '@/regulation-limits/regulationLimits.queries'
import EvidenceFields from './EvidenceFields'

/** 한국 시간의 오늘(YYYY-MM-DD) */
const seoulToday = () =>
  new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Seoul'}).format(new Date())

interface SectionProps {
  title: string
  error?: string
  children: ReactNode
}

const Section = ({title, error, children}: SectionProps) => (
  <section className='separated py-4'>
    <h3 className='strong body-copy mt-0 mb-2 text-sm'>{title}</h3>
    {children}
    {error && (
      <p role='alert' className='area-error mt-2 mb-0'>
        {error}
      </p>
    )}
  </section>
)

interface MetricFieldsProps {
  metric: '건폐율' | '용적률'
  found?: FoundMetric
  /** 용도지역이나 조건을 아직 고르지 않아 비어 있는지 */
  isWaiting: boolean
  draft: MetricDraft
  onChange: (draft: MetricDraft) => void
}

const MetricFields = ({
  metric,
  found,
  isWaiting,
  draft,
  onChange,
}: MetricFieldsProps) => {
  const id = useId()
  const limit = foundLimit(found, draft)
  const value = metricValue(found, draft)
  const isCustom = value !== null && value !== limit?.value
  return (
    <div className='min-w-0'>
      {!!found?.options.length && (
        <Radio.Group
          className='mb-3 flex flex-col gap-1'
          aria-label={`${metric} 상한의 적용 조건`}
          value={draft.condition}
          options={found.options.map(({condition, value: percent, source}) => ({
            value: condition,
            label: `${condition} ${percentText(percent)} · ${source}`,
          }))}
          onChange={({target}) =>
            onChange({...draft, condition: target.value, value: undefined})
          }
        />
      )}
      <label htmlFor={id} className='secondary mb-1 block'>
        {metric} 상한
      </label>
      <NumberInput
        id={id}
        value={value}
        precision={2}
        inputMode='decimal'
        suffix={<span className='secondary'>%</span>}
        aria-describedby={`${id}-source`}
        onChange={(next) => onChange({...draft, value: next})}
      />
      <p id={`${id}-source`} className='caption secondary mt-1 mb-0 break-keep'>
        {isCustom && '직접 입력 · '}
        {limit
          ? `${limit.isConfirmed ? '확정' : '참고, 확인 필요'} ${percentText(limit.value)} · ${limit.source}`
          : isWaiting
            ? '용도지역을 선택해 상한을 확인하세요.'
            : found?.options.length
              ? '조건을 고르면 채워집니다.'
              : isCustom
                ? '입력한 값의 근거를 확인하세요.'
                : '확인한 상한을 직접 입력하세요.'}
      </p>
      {limit && value !== null && value > limit.value && (
        <p className='area-warning mt-1 mb-0'>
          {limit.source.includes('조례') ? '조례' : '찾은'} 상한보다 큽니다.
          고시나 완화 근거를 확인하세요.
        </p>
      )}
      {isCustom && (
        <EvidenceFields
          label={`${metric} 상한`}
          value={draft.evidence}
          onChange={(evidence) => onChange({...draft, evidence})}
        />
      )}
    </div>
  )
}

interface HeightFieldsProps {
  title: string
  unit: string
  precision: number
  found: FoundHeight[]
  /** 고른 용도지역 */
  zone: string | null
  draft: HeightDraft
  error?: string
  onChange: (draft: HeightDraft) => void
}

const HeightFields = ({
  title,
  unit,
  precision,
  found,
  zone,
  draft,
  error,
  onChange,
}: HeightFieldsProps) => {
  const choice = heightChoice(draft, found, zone)
  return (
    <Section title={`${title}(선택)`} error={error}>
      <Radio.Group
        className='flex flex-col gap-2'
        aria-label={title}
        value={choice}
        onChange={({target}) => onChange({...draft, choice: target.value})}
        options={[
          ...found.map(({id, value, source, note}) => ({
            value: id,
            label: (
              <span className='break-keep'>
                {value}
                {unit} 이하 · {source}
                <span className='caption secondary block'>{note}</span>
              </span>
            ),
          })),
          {value: CUSTOM, label: '직접 입력'},
          {value: NONE, label: '비워 두기 · 확인 필요로 표시'},
        ]}
      />
      {choice === CUSTOM && (
        <div className='mt-2'>
          <NumberInput
            aria-label={`${title} 직접 입력`}
            value={draft.value}
            precision={precision}
            suffix={<span className='secondary'>{unit}</span>}
            onChange={(value) => onChange({...draft, value})}
          />
          <EvidenceFields
            label={title}
            value={draft.evidence}
            onChange={(evidence) => onChange({...draft, evidence})}
          />
        </div>
      )}
    </Section>
  )
}

export interface LimitConfirmModalProps {
  open: boolean
  pnu: string | null
  /** 건폐율·용적률 조회 결과. 받지 못했으면 undefined */
  limits?: RegulationLimits
  isLoading: boolean
  isError: boolean
  onRetry: () => void
  registeredArea: number | null
  initialDraft: LimitDraft
  onConfirm: (limits: ConfirmedLimits, draft: LimitDraft) => void
  onCancel: () => void
}

const heightNotice = (
  data: HeightRegulations | undefined,
  isLoading: boolean,
  isError: boolean,
): string => {
  if (isLoading)
    return '층수·높이 조문을 찾고 있습니다. 기다리지 않고 시작할 수 있습니다.'
  if (isError || data?.failures.length)
    return '층수·높이 조문의 일부 또는 전부를 받지 못했습니다. 조례를 직접 확인하세요.'
  return '가로구역별 높이, 지구단위계획, 고도지구의 높이는 자동으로 찾지 못합니다. 고시를 확인했으면 직접 입력하세요.'
}

const LimitConfirmForm = ({
  open,
  pnu,
  limits,
  isLoading,
  isError,
  onRetry,
  registeredArea,
  initialDraft,
  onConfirm,
  onCancel,
}: LimitConfirmModalProps) => {
  const [draft, setDraft] = useState(initialDraft)
  const [isChecked, setIsChecked] = useState(false)
  const siteAreaId = useId()
  const height = useHeightRegulationsQuery(pnu)
  const siteZones = useMemo(() => (limits ? foundZones(limits) : []), [limits])
  const isManualZone = !isLoading && siteZones.length === 0
  const rules = useRegulationLimitRulesQuery(isManualZone)
  const referenceDate = limits?.referenceDate ?? seoulToday()
  const zones = useMemo(
    () =>
      isManualZone ? decreeZones(rules.data ?? [], referenceDate) : siteZones,
    [isManualZone, rules.data, referenceDate, siteZones],
  )
  const clauses = height.data?.collectedClauses ?? []
  const context: LimitContext = {
    zones,
    isManualZone,
    floors: foundHeights(clauses, 'maxFloors'),
    heights: foundHeights(clauses, 'maxHeightM'),
    registeredArea,
    referenceDate,
  }
  const zone = selectedZone(draft, context)
  const errors = isChecked ? draftErrors(draft, context) : {}
  const change = (part: Partial<LimitDraft>) =>
    setDraft((previous) => ({...previous, ...part}))
  const partArea = (name: string): string => {
    const area = limits?.mixedZoning?.parts.find(
      ({zoningDistrictName}) => zoningDistrictName === name,
    )?.areaSqm
    return area ? ` · 추정 ${areaText(Number(area))}` : ''
  }
  const reasons = uniq([
    ...(limits?.siteReasons ?? []),
    ...(zone
      ? [...zone.metrics.건폐율.reasons, ...zone.metrics.용적률.reasons]
      : []),
  ])
  const isMixed = !!limits && isMixedSite(limits)

  const limitNotice = () => {
    if (isLoading) return '건폐율과 용적률 상한을 조회하고 있습니다.'
    if (isError) return '대지의 건폐율·용적률 상한을 불러오지 못했습니다.'
    if (!zone)
      return zones.length
        ? '용도지역을 선택해 건폐율과 용적률 상한을 확인하세요.'
        : '건폐율과 용적률 상한을 직접 확인하세요.'
    const missing = (['건폐율', '용적률'] as const).filter(
      (metric) =>
        !zone.metrics[metric].limit && !zone.metrics[metric].options.length,
    )
    return missing.length
      ? `${missing.join('·')} 상한은 확인한 값을 직접 입력하세요.`
      : '건폐율과 용적률의 적용 조건과 출처를 확인하세요.'
  }

  const confirm = () => {
    setIsChecked(true)
    const confirmed = confirmDraft(draft, context)
    if (confirmed) onConfirm(confirmed, draft)
  }

  return (
    <Modal
      title='시뮬레이션에 쓸 상한 확인'
      open={open}
      width={640}
      okText='이 상한으로 시작'
      cancelText='취소'
      okButtonProps={{disabled: isLoading}}
      onOk={confirm}
      onCancel={onCancel}
    >
      <p className='secondary mt-0 mb-2 break-keep'>
        법규 기준일 {referenceDate}
        <span role='status' className='block'>
          {limitNotice()}
        </span>
      </p>
      <Section title='건물 용도'>
        <LandUseActivitySelect
          value={draft.buildingUse}
          onChange={(buildingUse) => change({buildingUse})}
        />
        {!draft.buildingUse && (
          <p className='caption secondary mt-1 mb-0 break-keep'>
            비워 두면 대지 안의 공지, 공개공지, 주차대수를 판정하지 않습니다.
          </p>
        )}
      </Section>
      <Section title='법정 대지면적' error={errors.siteArea}>
        <NumberInput
          id={siteAreaId}
          aria-label='법정 대지면적'
          value={draft.siteArea}
          precision={4}
          placeholder={
            registeredArea === null
              ? undefined
              : `토지대장 ${registeredArea.toLocaleString('ko-KR')}`
          }
          suffix={<span className='secondary'>㎡</span>}
          onChange={(siteArea) => change({siteArea})}
        />
        {(draft.siteArea ?? registeredArea) === registeredArea &&
          registeredArea !== null && (
            <p className='caption secondary mt-1 mb-0 break-keep'>
              토지대장 면적(참고값)입니다. 건축선과 도로 사이 등 빼야 할 면적이
              있으면 고치세요.
            </p>
          )}
      </Section>
      <Section title='건폐율·용적률 상한'>
        {!isLoading && (
          <>
            {isError && (
              <ArchiAlert
                className='mb-3'
                type='error'
                title='상한 조회 실패'
                description={
                  zones.length
                    ? '다시 조회하거나 용도지역을 선택해 시행령 상한을 참고하세요.'
                    : '다시 조회하거나 확인한 상한을 직접 입력하세요.'
                }
                action={<Button onClick={onRetry}>다시 조회</Button>}
              />
            )}
            {((isManualZone && (rules.isFetching || zones.length > 0)) ||
              zones.length > 1) && (
              <div className='mb-3'>
                <Select
                  className='focus-field w-full'
                  size='large'
                  aria-label='적용할 용도지역'
                  placeholder='적용할 용도지역 선택'
                  loading={rules.isFetching}
                  value={zone?.zone}
                  options={zones.map(({zone: name}) => ({
                    value: name,
                    label: `${name}${partArea(name)}`,
                  }))}
                  onChange={(name) => setDraft(withZone(draft, name))}
                />
                <p className='caption secondary mt-1 mb-0 break-keep'>
                  {isManualZone
                    ? '고르면 시행령 상한을 채웁니다. 토지이용계획에서 용도지역을 확인하세요.'
                    : isMixed
                      ? '둘 이상의 용도지역에 걸친 대지입니다. 어느 지역의 상한을 쓸지 고르면 두 값이 함께 채워집니다.'
                      : null}
                </p>
                {errors.zone && (
                  <p role='alert' className='area-error mt-1 mb-0'>
                    {errors.zone}
                  </p>
                )}
              </div>
            )}
            {zones.length === 1 && zone && (
              <p className='secondary mt-0 mb-2'>{zone.zone}</p>
            )}
            <div className='grid grid-cols-1 gap-4 min-[481px]:grid-cols-2'>
              {(
                [
                  ['건폐율', 'coverage'],
                  ['용적률', 'far'],
                ] as const
              ).map(([metric, key]) => (
                <div key={key} className='min-w-0'>
                  <MetricFields
                    metric={metric}
                    found={zone?.metrics[metric]}
                    isWaiting={!zone && zones.length > 0}
                    draft={draft[key]}
                    onChange={(next) => change({[key]: next})}
                  />
                  {errors[key] && (
                    <p role='alert' className='area-error mt-1 mb-0'>
                      {errors[key]}
                    </p>
                  )}
                </div>
              ))}
            </div>
            {reasons.length > 0 && (
              <ArchiAlert
                className='mt-3'
                type='warning'
                title='상한을 확정하지 못한 이유'
                description={reasons}
              />
            )}
          </>
        )}
      </Section>
      <HeightFields
        title='층수 상한'
        unit='층'
        precision={0}
        found={context.floors}
        zone={zone?.zone ?? null}
        draft={draft.floors}
        error={errors.floors}
        onChange={(floors) => change({floors})}
      />
      <HeightFields
        title='높이 상한'
        unit='m'
        precision={2}
        found={context.heights}
        zone={zone?.zone ?? null}
        draft={draft.height}
        error={errors.height}
        onChange={(next) => change({height: next})}
      />
      <p role='status' className='caption secondary mb-0 break-keep'>
        {heightNotice(height.data, height.isLoading, height.isError)}
      </p>
    </Modal>
  )
}

/** 열 때마다 받은 초깃값으로 새로 시작한다. */
const LimitConfirmModal = (props: LimitConfirmModalProps) =>
  props.open ? <LimitConfirmForm {...props} /> : null

export default LimitConfirmModal
