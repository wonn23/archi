import {zoneNames as reviewZoneNames} from '@/regulation-limits/regulationReview'
import PageLayout from '@/components/PageLayout'
import AddressSearch from '@/address/components/AddressSearch'
import BuildingInfoFields from '@/land/components/BuildingInfoFields'
import ExcelDownloadPage from '@/land/components/ExcelDownloadPage'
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
import {ConfigProvider, Form} from 'antd'
import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {useNavigate, useSearchParams} from 'react-router'

const INITIAL_VALUES: DesignValues = {landUseNm: ''}

/** 시작 화면에만 사용하는 장식용 축측도. 실제 대지나 검토 수치를 나타내지 않는다. */
const BuildingDrawing = () => (
  <div className='site-drawing relative min-w-0 pt-8' aria-hidden='true'>
    <svg
      className='block w-full'
      viewBox='0 0 520 390'
      fill='none'
      stroke='currentColor'
    >
      <g opacity='.35' strokeWidth='.8'>
        {Array.from({length: 12}, (_, i) => (
          <path
            key={i}
            d={`M${20 + i * 24} ${250 + i * 11}l240 -110 M${20 + i * 24} ${250 - i * 11}l240 110`}
          />
        ))}
      </g>
      <path strokeDasharray='5 4' d='M38 238L263 134 487 236 260 342Z' />
      <g strokeLinejoin='round' strokeWidth='1.2'>
        {[0, 1, 2, 3].map((floor) => (
          <g key={floor} transform={`translate(0 ${-floor * 28})`}>
            <path
              fill='var(--ant-color-bg-layout)'
              d='M110 207l164 74v28l-164 -74Z'
            />
            <path
              fill='var(--ant-color-primary-bg-hover)'
              d='M274 281l126 -57v28l-126 57Z'
            />
            {Array.from({length: 8}, (_, i) => (
              <path
                key={i}
                fill='var(--ant-color-bg-container)'
                d={`M${116 + i * 20} ${214 + i * 9}l14 6v15l-14 -6Z`}
              />
            ))}
            {Array.from({length: 6}, (_, i) => (
              <path
                key={i}
                fill='var(--ant-color-bg-layout)'
                d={`M${280 + i * 20} ${283 - i * 9}l14 -6v15l-14 6Z`}
              />
            ))}
            <path
              fill='var(--ant-color-bg-container)'
              d='M110 207l126 -57 164 74 -126 57Z'
            />
          </g>
        ))}
        <g transform='translate(0 -84)'>
          <path
            fill='var(--ant-color-bg-layout)'
            d='M203 194l65 29v14l-65 -29Z'
          />
          <path
            fill='var(--ant-color-primary-bg-hover)'
            d='M268 223l46 -21v14l-46 21Z'
          />
          <path
            fill='var(--ant-color-bg-container)'
            d='M203 194l46 -21 65 29 -46 21Z'
          />
        </g>
      </g>
      <path strokeDasharray='3 3' d='M110 235V40 M400 252V64 M274 309V100' />
      <g fill='currentColor'>
        <circle cx='38' cy='238' r='4' />
        <circle cx='487' cy='236' r='4' />
        <circle cx='260' cy='342' r='4' />
        <path d='M43 71v-29l-7 21 7-3 7 3-7-21' />
      </g>
      <path d='M110 123 L65 143 V255 L110 235 M61 141 l8 4 M61 253 l8 4 M110 123l-8 4 M400 140l41 18 V270L400 252 M437 155l8 6 M437 267l8 6' />
      {[143, 171, 199, 227, 255].map((y) => (
        <path key={y} d={`M59 ${y}h12`} />
      ))}
      <g fill='currentColor' stroke='none'>
        <text x='422' y='112'>
          4F
        </text>
        <text x='40' y='35'>
          N
        </text>
        <text transform='translate(55 217) rotate(-90)'>14,000</text>
      </g>
    </svg>
    <div className='caption secondary flex justify-between px-4 py-3'>
      <span>ARCHI / AXONOMETRIC</span>
      <span>01 — 04</span>
    </div>
  </div>
)

/** 글자 확대나 입력 안내로 카드가 길어지면 고정을 풀어 마지막 입력란까지 접근할 수 있게 한다. */
const PlanPanel = ({children}: {children: ReactNode}) => {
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
        <span className='secondary'>신축 기준</span>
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
  const [form] = Form.useForm<DesignValues>()
  const values = Form.useWatch([], form) ?? INITIAL_VALUES
  const landUseNm = values.landUseNm ?? ''
  const [address, setAddress] = useState<Address | null>(null)
  const [searchKeyword, setSearchKeyword] = useState<string | null>(null)
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const showExcel = !!address && params.get('output') === 'excel'
  /** 상한 확인 창에서 정한 값. 대지가 바뀌면 지운다 */
  const [massing, setMassing] = useState<{
    limits: ConfirmedLimits
    draft: LimitDraft
  } | null>(null)
  const [isConfirming, setIsConfirming] = useState(false)
  const showMassing =
    !!address && !!massing && params.get('output') === 'massing'
  const output = showExcel ? 'excel' : showMassing ? 'massing' : null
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
  const pnu = address?.pnu ?? null
  const detailQueries = useLandDetailQuery(pnu, landUseNm)
  const registeredArea = registerArea(useLandRegisterQuery(pnu).data)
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
  const ready = isEqual(
    limitsQuery,
    toRegulationLimitsQuery(pnu, design, formatErrors),
  )
  const limits = useRegulationLimitsQuery(limitsQuery, ready)

  // 토지대장 면적을 처음 값으로 넣는다. 사용자가 먼저 넣은 값은 덮어쓰지 않고, 나중에 지워도 다시 채우지 않는다.
  useEffect(() => {
    if (registeredArea !== null && form.getFieldValue('siteArea') == null) {
      form.setFieldValue('siteArea', registeredArea)
    }
  }, [form, pnu, registeredArea])

  const handleSelectAddress = (selected: Address) => {
    // 출력 화면을 새로고침한 경우 새로 선택한 대지는 검토 화면에서 시작한다.
    if (!address && params.has('output')) setParams({}, {replace: true})
    // 새 대지의 토지대장 면적으로 다시 채울 수 있도록 기존 면적을 지운다.
    if (address && address.pnu !== selected.pnu) {
      setMassing(null)
      setFormatErrors(({grossFloorArea, parkingFloorArea}) => ({
        grossFloorArea,
        parkingFloorArea,
      }))
      form.setFieldsValue({
        siteArea: null,
        buildingArea: null,
        floorAreaForFar: null,
      })
    }
    setAddress(selected)
  }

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
  }

  return (
    <PageLayout title='대지·건축 법규 검토' compact>
      {!address ? (
        <section className='site-intro grid grid-cols-1 items-center gap-8 py-2 min-[841px]:min-h-[calc(100dvh-152px)] min-[841px]:grid-cols-[50%_45%] min-[841px]:gap-[5%] min-[841px]:py-8'>
          <div className='min-w-0'>
            <div className='mb-7'>
              <div className='site-eyebrow strong mb-4 flex items-center gap-2'>
                대지·건축 법규 검토
              </div>
              <h2 className='site-title m-0'>
                이 땅에 얼마나
                <br />
                <span>지을 수 있을까요?</span>
              </h2>
              <p className='secondary mt-5 mb-0'>
                주소로 용도지역과 건폐율·용적률 한도를 확인하고{' '}
                <br className='hidden min-[461px]:block' />
                건축계획에 적용되는 법규를 검토하세요.
              </p>
            </div>

            <AddressSearch onSelect={handleSelectAddress} landing />
          </div>
          <BuildingDrawing />
        </section>
      ) : (
        <>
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
                buildingM2: errors.buildingArea ? null : values.buildingArea,
                grossM2: errors.grossFloorArea ? null : values.grossFloorArea,
                farAreaM2: errors.floorAreaForFar
                  ? null
                  : values.floorAreaForFar,
              }}
              address={address}
              landUseNm={landUseNm}
              limits={limits.isError ? undefined : limits.data}
              siteError={errors.siteArea}
              onChangeAddress={handleSelectAddress}
              onSearch={() => setSearchKeyword('건폐율')}
              onExport={() => {
                reviewReturn.current = {
                  scroll: window.scrollY,
                  buttonId: 'land-excel-button',
                }
                setParams({output: 'excel'})
              }}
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
                  key={address.id}
                  address={address}
                  queries={detailQueries}
                  design={design}
                  limits={limits}
                  errors={errors}
                  onSearch={setSearchKeyword}
                />
              </section>
              <PlanPanel>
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
                    initialValues={INITIAL_VALUES}
                  >
                    <BuildingInfoFields
                      registeredArea={registeredArea}
                      values={values}
                      onAreaInput={checkArea}
                      errors={errors}
                    />
                  </Form>
                </ConfigProvider>
              </PlanPanel>
            </div>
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
          </div>
          {showExcel && (
            <ExcelDownloadPage
              address={address}
              queries={detailQueries}
              landUseNm={landUseNm}
              onBack={() => void navigate(-1)}
            />
          )}
          {showMassing && (
            <MassingPage
              key={pnu}
              address={address}
              plan={values}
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
              limits.isError || limits.isPlaceholderData
                ? undefined
                : limits.data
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
        </>
      )}
    </PageLayout>
  )
}

export default LandReviewPage
