import PageLayout from '@/components/PageLayout'
import AddressSearch from '@/address/components/AddressSearch'
import BuildingInfoFields from '@/land/components/BuildingInfoFields'
import LandInfoCollapse from '@/land/components/LandInfoCollapse'
import LandSummary from '@/land/components/LandSummary'
import {
  type DesignValues,
  editedSiteArea,
  missingText,
  parkingMissing,
  registerArea,
  toParkingQuery,
  toRegulationLimitsQuery,
} from '@/land/designValues'
import {useLandRegisterQuery} from '@/land/land.queries'
import {useDebouncedValue} from '@/lib/useDebouncedValue'
import ParkingRequirementCard from '@/parking-requirements/components/ParkingRequirementCard'
import type {Address} from '@archi/types'
import {Card, ConfigProvider, Form} from 'antd'
import {useEffect, useMemo, useState} from 'react'

const INITIAL_VALUES: DesignValues = {landUseNm: ''}

const LandReviewPage = () => {
  const [form] = Form.useForm<DesignValues>()
  const values = Form.useWatch([], form) ?? INITIAL_VALUES
  const landUseNm = values.landUseNm ?? ''
  const [address, setAddress] = useState<Address | null>(null)
  const pnu = address?.pnu ?? null
  const registeredArea = registerArea(useLandRegisterQuery(pnu).data)
  const input = useMemo(() => ({pnu, values}), [pnu, values])
  const debounced = useDebouncedValue(input)
  // 대지를 바꾼 직후에는 이전 대지의 면적·거리가 아직 남아 있다. 그 값으로 새 대지를 조회하지 않게 뺀다.
  const isMoved = debounced.pnu !== null && debounced.pnu !== pnu
  const settled = isMoved
    ? {
        ...debounced.values,
        siteArea: undefined,
        northBoundaryDistance: undefined,
      }
    : debounced.values
  const design = {
    ...settled,
    landUseNm,
    siteArea: editedSiteArea(settled.siteArea, registeredArea),
  }
  const limitsQuery = toRegulationLimitsQuery(pnu, design)

  // 토지대장 면적을 처음 값으로 넣는다. 사용자가 먼저 넣은 값은 덮어쓰지 않고, 나중에 지워도 다시 채우지 않는다.
  useEffect(() => {
    if (registeredArea !== null && form.getFieldValue('siteArea') == null) {
      form.setFieldValue('siteArea', registeredArea)
    }
  }, [form, pnu, registeredArea])

  const handleSelectAddress = (selected: Address) => {
    // 다른 대지로 바꾸면 이전 대지의 거리와 면적으로 판정하지 않게 지운다. 면적은 새 대지의 토지대장 면적으로 다시 채운다.
    if (address && address.pnu !== selected.pnu) {
      form.setFieldValue('northBoundaryDistance', undefined)
      form.setFieldValue('siteArea', undefined)
    }
    setAddress(selected)
  }

  return (
    <PageLayout title='대지·건축 법규 검토' compact>
      <section
        className={
          address
            ? 'surface flex flex-col gap-4 p-4 sm:p-6'
            : 'site-intro relative mx-auto w-full max-w-4xl text-center'
        }
      >
        {address ? (
          <h2 className='section-title strong m-0'>1. 대지 조회</h2>
        ) : (
          <div className='mb-7'>
            <h2 className='site-title m-0'>
              주소로 시작하는
              <br />
              <span>건축 법규 검토</span>
            </h2>
            <p className='secondary mt-5 mb-0'>
              대지를 선택하면 용도지역과 건폐율·용적률 한도를 조회합니다.
            </p>
          </div>
        )}
        <div
          className={
            address ? undefined : 'site-search mx-auto max-w-2xl text-left'
          }
        >
          <ConfigProvider
            theme={address ? {} : {token: {controlHeightLG: 56}}}
          >
            <AddressSearch onSelect={handleSelectAddress} />
          </ConfigProvider>
        </div>
        {address && (
          <LandSummary
            address={address}
            landUseNm={landUseNm}
            limitsQuery={limitsQuery}
          />
        )}
      </section>
      {address && (
        <>
          <Card title='2. 건축 계획 입력'>
            {/* 입력 카드의 라벨과 입력칸 사이 간격을 줄인다. */}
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
                <div className='mb-4 secondary'>
                  신축 기준으로 검토합니다. 기존 건물은 조회하지 않으므로 대지에
                  건물이 있는지 직접 확인해 주세요.
                </div>
                <BuildingInfoFields registeredArea={registeredArea} />
              </Form>
            </ConfigProvider>
          </Card>
          <ParkingRequirementCard
            query={toParkingQuery(address.pnu, design)}
            waiting={missingText(parkingMissing(design))}
          />
          <section className='flex flex-col gap-3'>
            <div className='section-title strong body-copy'>상세 조회 결과</div>
            <LandInfoCollapse address={address} design={design} />
          </section>
        </>
      )}
    </PageLayout>
  )
}

export default LandReviewPage
