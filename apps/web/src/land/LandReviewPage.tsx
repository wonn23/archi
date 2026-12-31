import SiteLawSearch from '@/legal-search/SiteLawSearch'
import {toChatPlan} from '@/legal-search/siteChat'
import {useSiteReviews} from './useSiteReviews'
import {features} from '@/lib/features'
import {zoneRequest, zoneTotal} from './zonePlans'
import {zoneNames as reviewZoneNames} from '@/regulation-limits/regulationReview'
import PageLayout from '@/components/PageLayout'
import {useReviewSession, resetReview} from './reviewSession'
import {useReviewScroll} from './useReviewScroll'
import {useSelectSite} from './useSelectSite'
import BuildingInfoFields from '@/land/components/BuildingInfoFields'
import {ExcelDownloadButton} from '@/land/components/ExcelDownloadButton'
import LandInfoCollapse from '@/land/components/LandInfoCollapse'
import LandSummary from '@/land/components/LandSummary'
import LimitConfirmModal from '@/massing/components/LimitConfirmModal'
import MassingPage from '@/massing/components/MassingPage'
import {type LimitDraft, newDraft} from '@/massing/limitDraft'
import type {ConfirmedLimits} from '@/massing/massingLimits'
import LegalSearchDrawer from '@/legal-search/components/LegalSearchDrawer'
import {
  type DesignValues,
  type AreaErrors,
  areaFormatError,
  areaErrors,
  editedSiteArea,
  registerArea,
  toRegulationLimitsQuery,
} from '@/land/designValues'
import {useLandDetailQuery, useLandRegisterQuery} from '@/land/land.queries'
import {useDebouncedValue} from '@/lib/useDebouncedValue'
import {useRegulationLimitsQuery} from '@/regulation-limits/regulationLimits.queries'
import {isEqual} from 'lodash'
import type {Address} from '@archi/types'
import {Button, ConfigProvider, Form} from 'antd'
import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {Navigate, useNavigate, useSearchParams} from 'react-router'

/** 글자 확대나 입력 안내로 카드가 길어지면 고정을 풀어 마지막 입력란까지 접근할 수 있게 한다. */
const PlanPanel = ({
  children,
  onReset,
}: {
  children: ReactNode
  onReset: () => void
}) => {
  const panel = useRef<HTMLElement>(null)
  const [fits, setFits] = useState(false)
  useEffect(() => {
    const element = panel.current
    if (!element) return
    const measure = () =>
      setFits(element.offsetHeight + 32 <= window.innerHeight)
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    window.addEventListener('resize', measure)
    measure()
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  return (
    <aside
      ref={panel}
      id='building-plan'
      tabIndex={-1}
      aria-labelledby='plan-title'
      className={`surface min-w-0 scroll-mt-4 p-3 min-[841px]:p-4 min-[1021px]:p-6 ${fits ? 'min-[841px]:[@media(min-height:661px)]:sticky top-4' : ''}`}
    >
      <div className='mb-4 flex items-center justify-between gap-2'>
        <h2 id='plan-title' className='section-title strong m-0'>
          건축계획
        </h2>
        <div className='flex items-center gap-2'>
          <span className='secondary'>신축 기준</span>
          <Button size='small' onClick={onReset}>
            초기화
          </Button>
        </div>
      </div>
      {children}
      <p className='secondary mt-4 mb-0'>
        기존 건물은 조회하지 않으므로 대지에 건물이 있는지 직접 확인해 주세요.
      </p>
      <a
        className='mt-3 flex min-h-11 items-center justify-center min-[841px]:hidden'
        href='#review-results'
      >
        검토 결과로 돌아가기 ↑
      </a>
    </aside>
  )
}

const LandReviewPage = () => {
  const address = useReviewSession((state) => state.address)
  const [revision, setRevision] = useState(0)
  if (!address) return <Navigate to='/' replace />
  const handleReset = () => {
    window.scrollTo(0, 0)
    resetReview()
    setRevision((previous) => previous + 1)
  }
  return (
    <SiteReview
      key={JSON.stringify([address.pnu || address.id, revision])}
      address={address}
      onReset={handleReset}
    />
  )
}

const SiteReview = ({
  address,
  onReset,
}: {
  address: Address
  onReset: () => void
}) => {
  useReviewScroll()
  const handleSelectAddress = useSelectSite(true)
  const [form] = Form.useForm<DesignValues>()
  const [initialPlan] = useState(() => useReviewSession.getState().plan)
  const zoneInputs = useReviewSession((state) => state.zoneInputs)
  const values = Form.useWatch([], {form, preserve: true}) ?? initialPlan
  const landUseNm = values.landUseNm ?? ''
  const [searchKeyword, setSearchKeyword] = useState<string | null>(null)
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  /** 상한 확인 창에서 정한 값. 대지가 바뀌면 지운다 */
  const [massing, setMassing] = useState<{
    limits: ConfirmedLimits
    draft: LimitDraft
  } | null>(null)
  const [isConfirming, setIsConfirming] = useState(false)
  const showMassing = !!massing && params.get('output') === 'massing'
  const showSearch = params.get('output') === 'search'
  const output = showSearch ? 'search' : showMassing ? 'massing' : null
  const reviewReturn = useRef<{scroll: number; buttonId: string} | null>(null)
  useLayoutEffect(() => {
    if (output) {
      window.scrollTo(0, 0)
      document.getElementById(`${output}-title`)?.focus({preventScroll: true})
    } else if (reviewReturn.current) {
      const {scroll, buttonId} = reviewReturn.current
      window.scrollTo(0, scroll)
      document.getElementById(buttonId)?.focus({preventScroll: true})
      reviewReturn.current = null
    }
  }, [output])
  const {pnu} = address
  const detailQueries = useLandDetailQuery(pnu, landUseNm)
  const register = useLandRegisterQuery(pnu)
  const registeredArea = registerArea(
    register.isSuccess ? register.data : undefined,
  )
  const input = useMemo(() => ({pnu, values}), [pnu, values])
  const debounced = useDebouncedValue(input)
  // 입력 지연 중에 이전 대지의 면적으로 새 대지를 조회하지 않는다.
  const isMoved = debounced.pnu !== null && debounced.pnu !== pnu
  const settled = isMoved ? values : debounced.values
  const design = {
    ...settled,
    landUseNm,
    siteArea: editedSiteArea(settled.siteArea, registeredArea),
  }
  // 현재 입력으로 키부터 바꾼다. 전송만 지연해 이전 판정이 잠시 남지 않게 한다.
  const [formatErrors, setFormatErrors] = useState<AreaErrors>({})
  const checkArea = (key: keyof AreaErrors, text: string) => {
    const error = areaFormatError(text)
    setFormatErrors((previous) => {
      if (previous[key] === error) return previous
      const next = {...previous}
      if (error) next[key] = error
      else delete next[key]
      return next
    })
  }
  const errors = areaErrors(values, formatErrors)
  const limitsQuery = toRegulationLimitsQuery(
    pnu,
    {
      ...values,
      siteArea: editedSiteArea(values.siteArea, registeredArea),
    },
    formatErrors,
  )
  const zonePlan = zoneRequest(zoneInputs, values.grossFloorArea)
  const settledZones = useDebouncedValue(zonePlan.json)
  const ready =
    settledZones === zonePlan.json &&
    isEqual(limitsQuery, toRegulationLimitsQuery(pnu, design, formatErrors))
  const limits = useRegulationLimitsQuery(
    limitsQuery && zonePlan.json
      ? {...limitsQuery, zonePlans: zonePlan.json}
      : limitsQuery,
    ready,
  )
  const reviews = useSiteReviews(pnu, design)
  const mixed = limits.data?.mixedZoning
  const regional =
    mixed?.areaLimits?.length && !mixed.averageLimits?.length
      ? mixed
      : undefined
  const names = regional?.parts.map((part) => part.zoningDistrictName) ?? []
  const building = regional
    ? zoneTotal(names, zoneInputs, 'buildingArea')
    : values.buildingArea
  const far = regional
    ? zoneTotal(names, zoneInputs, 'floorAreaForFar')
    : values.floorAreaForFar
  const reviewErrors = regional
    ? {
        ...errors,
        buildingArea: undefined,
        floorAreaForFar: zonePlan.exceeds
          ? '산정용 연면적 합계를 확인하세요.'
          : undefined,
      }
    : errors

  // 토지대장 면적을 처음 값으로 넣는다. 사용자가 먼저 넣은 값은 덮어쓰지 않고, 나중에 지워도 다시 채우지 않는다.
  useEffect(() => {
    if (
      registeredArea !== null &&
      form.getFieldValue('siteArea') === undefined
    ) {
      form.setFieldValue('siteArea', registeredArea)
    }
  }, [form, pnu, registeredArea])

  const handleConfirmLimits = (limits: ConfirmedLimits, draft: LimitDraft) => {
    setMassing({limits, draft})
    setIsConfirming(false)
    if (showMassing) return
    reviewReturn.current = {
      scroll: window.scrollY,
      buttonId: 'massing-button',
    }
    setParams({output: 'massing'})
  }

  const handleApplyMassing = (applied: DesignValues) => {
    setFormatErrors({})
    form.setFieldsValue(applied)
    useReviewSession.setState({plan: form.getFieldsValue()})
  }

  return (
    <PageLayout title={showSearch ? '법규 검색' : '대지 검토'} compact>
      {/* 검토 화면을 유지해 출력 후에도 입력값과 펼친 항목을 보존한다. */}
      <div className={output ? 'hidden' : 'contents'}>
        <LandSummary
          reviewDraft={{
            uses: landUseNm,
            asOf:
              ready && limits.isSuccess && !limits.isPlaceholderData
                ? limits.data.referenceDate
                : null,
            zones:
              ready && limits.isSuccess && !limits.isPlaceholderData
                ? reviewZoneNames(limits.data).join(', ')
                : '',
            siteM2: errors.siteArea
              ? null
              : (values.siteArea ?? registeredArea),
            buildingM2: reviewErrors.buildingArea ? null : building,
            grossM2: errors.grossFloorArea ? null : values.grossFloorArea,
            farAreaM2: reviewErrors.floorAreaForFar ? null : far,
          }}
          address={address}
          landUseNm={landUseNm}
          limits={limits.isError ? undefined : limits.data}
          siteError={errors.siteArea}
          onChangeAddress={handleSelectAddress}
          onSearch={() => {
            reviewReturn.current = {
              scroll: window.scrollY,
              buttonId: 'site-search-button',
            }
            setParams({output: 'search'})
          }}
          excelButton={
            <ExcelDownloadButton
              report={{
                reviews,
                limits,
                registeredArea,
                plan: {
                  ...values,
                  landUseNm,
                  buildingArea: building,
                  floorAreaForFar: far,
                },
                errors: reviewErrors,
                ready:
                  ready && !register.isFetching && isEqual(values, settled),
              }}
              address={address}
              queries={detailQueries}
            />
          }
          onSimulate={() => setIsConfirming(true)}
        />
        <div className='grid grid-cols-1 items-start gap-5 min-[841px]:grid-cols-[minmax(0,66fr)_minmax(0,34fr)]'>
          <section
            id='review-results'
            tabIndex={-1}
            aria-label='대지 검토 결과'
            className='flex min-w-0 scroll-mt-4 flex-col gap-4'
          >
            <LandInfoCollapse
              reviews={reviews}
              key={address.id}
              address={address}
              queries={detailQueries}
              design={design}
              limits={limits}
              errors={reviewErrors}
              onSearch={setSearchKeyword}
            />
          </section>
          <PlanPanel onReset={onReset}>
            <ConfigProvider
              theme={{
                components: {
                  Form: {verticalLabelPadding: '0 0 4px'},
                },
              }}
            >
              <Form
                form={form}
                layout='vertical'
                initialValues={initialPlan}
                onValuesChange={(changes: Partial<DesignValues>) =>
                  useReviewSession.setState(({plan}) => ({
                    plan: {...plan, ...changes},
                  }))
                }
              >
                <BuildingInfoFields
                  regional={regional}
                  exceeds={zonePlan.exceeds}
                  registeredArea={registeredArea}
                  values={values}
                  onAreaInput={checkArea}
                  errors={errors}
                />
              </Form>
            </ConfigProvider>
          </PlanPanel>
        </div>
        {features.legalSearch && (
          <LegalSearchDrawer
            keyword={searchKeyword}
            context={
              limits.isSuccess && !limits.isPlaceholderData
                ? {
                    asOf: limits.data.referenceDate,
                    jurisdiction:
                      limits.data.address
                        ?.split(' ')
                        .find(
                          (part) =>
                            /[시군구]$/.test(part) &&
                            !/(광역시|특별시)$/.test(part),
                        ) ?? '',
                  }
                : undefined
            }
            onClose={() => setSearchKeyword(null)}
          />
        )}
      </div>
      <SiteLawSearch
        active={showSearch}
        pnu={pnu}
        plan={toChatPlan({
          buildingUse: landUseNm,
          groundFloors: values.groundFloors,
          siteArea: errors.siteArea
            ? null
            : (values.siteArea ?? registeredArea),
          buildingArea: reviewErrors.buildingArea ? null : building,
          grossFloorArea: errors.grossFloorArea ? null : values.grossFloorArea,
          floorAreaForFar: reviewErrors.floorAreaForFar ? null : far,
          parkingFloorArea: errors.parkingFloorArea
            ? null
            : values.parkingFloorArea,
        })}
        referenceDate={
          limits.isSuccess && !limits.isPlaceholderData
            ? limits.data.referenceDate
            : undefined
        }
        onBack={() => {
          if (reviewReturn.current) void navigate(-1)
          else setParams({}, {replace: true})
        }}
      />
      {showMassing && (
        <MassingPage
          key={pnu}
          address={address}
          plan={{...values, buildingArea: building, floorAreaForFar: far}}
          limits={massing.limits}
          onBack={() => void navigate(-1)}
          onEditLimits={() => setIsConfirming(true)}
          onApply={handleApplyMassing}
        />
      )}
      <LimitConfirmModal
        open={isConfirming}
        pnu={pnu}
        limits={
          limits.isError || limits.isPlaceholderData ? undefined : limits.data
        }
        isLoading={
          limitsQuery !== null &&
          !limits.isError &&
          (limits.isPending || limits.isPlaceholderData)
        }
        isError={limits.isError}
        onRetry={() => void limits.refetch()}
        registeredArea={registeredArea}
        initialDraft={{
          ...(massing?.draft ?? newDraft(landUseNm, null)),
          ...(showMassing
            ? {}
            : {
                buildingUse: landUseNm,
                siteArea: values.siteArea ?? registeredArea,
              }),
        }}
        onConfirm={handleConfirmLimits}
        onCancel={() => setIsConfirming(false)}
      />
    </PageLayout>
  )
}

export default LandReviewPage
