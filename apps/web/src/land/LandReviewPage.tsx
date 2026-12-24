import MainNav from '@/components/MainNav'
import AddressSearchModal from '@/address/components/AddressSearchModal'
import BuildingInfoFields from '@/land/components/BuildingInfoFields'
import LandInfoCollapse from '@/land/components/LandInfoCollapse'
import LandSummary from '@/land/components/LandSummary'
import {
  coverageMissing,
  type DesignValues,
  editedSiteArea,
  farFloorArea,
  farMissing,
  missingText,
  parkingMissing,
  registerArea,
  toParkingQuery,
  toRegulationLimitsQuery,
} from '@/land/designValues'
import {useLandRegisterQuery} from '@/land/land.queries'
import {useDebouncedValue} from '@/lib/useDebouncedValue'
import ParkingRequirementCard from '@/parking-requirements/components/ParkingRequirementCard'
import DesignRatioCard from '@/regulation-limits/components/DesignRatioCard'
import {SearchOutlined} from '@ant-design/icons'
import type {Address} from '@archi/types'
import {Button, Card, ConfigProvider, Empty, Form, Input, Space} from 'antd'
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
  const [isAddressSearchOpen, setIsAddressSearchOpen] = useState(false)

  // 토지대장 면적을 처음 값으로 넣는다. 사용자가 먼저 넣은 값은 덮어쓰지 않고, 나중에 지워도 다시 채우지 않는다.
  useEffect(() => {
    if (registeredArea !== null && form.getFieldValue('siteArea') == null) {
      form.setFieldValue('siteArea', registeredArea)
    }
  }, [form, pnu, registeredArea])

  const openAddressSearch = () => setIsAddressSearchOpen(true)

  const handleSelectAddress = (selected: Address) => {
    setIsAddressSearchOpen(false)
    // 다른 대지로 바꾸면 이전 대지의 거리와 면적으로 판정하지 않게 지운다. 면적은 새 대지의 토지대장 면적으로 다시 채운다.
    if (address && address.pnu !== selected.pnu) {
      form.setFieldValue('northBoundaryDistance', undefined)
      form.setFieldValue('siteArea', undefined)
    }
    setAddress(selected)
  }

  return (
    <div className='min-h-screen bg-gray-50'>
      <header className='border-b border-gray-200 bg-white'>
        <div className='mx-auto flex max-w-6xl items-center gap-3 px-6 py-4'>
          <img src='/favicon.png' alt='ARCHI' className='h-9 w-9 rounded-lg' />
          <div>
            <div className='text-lg font-bold leading-tight text-gray-900'>
              ARCHI
            </div>
            <div className='text-xs text-gray-500'>대지·건축 법규 검토</div>
          </div>
          <MainNav />
        </div>
      </header>

      <main className='mx-auto flex max-w-6xl flex-col gap-6 px-6 py-8'>
        <Card title='1. 대지 조회'>
          <div className='flex flex-col gap-4'>
            <div className='text-sm text-gray-500'>
              주소를 고르면 토지특성·토지이용계획·토지이용규제 정보를 자동으로
              조회합니다.
            </div>
            <Space.Compact block size='large'>
              <Input
                readOnly
                className='cursor-pointer'
                aria-label='검토할 주소'
                prefix={<SearchOutlined />}
                value={address?.roadAddress || address?.jibunAddress}
                placeholder='검토할 대지의 주소를 검색하세요'
                onClick={openAddressSearch}
                onPressEnter={openAddressSearch}
              />
              <Button type='primary' onClick={openAddressSearch}>
                주소 검색
              </Button>
            </Space.Compact>
            {address && (
              <LandSummary
                address={address}
                landUseNm={landUseNm}
                limitsQuery={limitsQuery}
              />
            )}
          </div>
        </Card>

        <Card title='2. 건축 계획 입력'>
          {address ? (
            /* label과 입력칸 사이 간격(기본 8px)을 줄인다. */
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
                <BuildingInfoFields registeredArea={registeredArea} />
              </Form>
            </ConfigProvider>
          ) : (
            <Empty
              className='py-12'
              description='검토할 대지의 주소를 먼저 검색해 주세요'
            />
          )}
        </Card>

        <AddressSearchModal
          open={isAddressSearchOpen}
          onSelect={handleSelectAddress}
          onCancel={() => setIsAddressSearchOpen(false)}
        />

        {address && (
          <>
            <DesignRatioCard
              query={limitsQuery}
              areas={[
                {
                  metric: '건폐율',
                  areaSqm: design.buildingArea || null,
                  waiting: missingText(coverageMissing(design)),
                },
                {
                  metric: '용적률',
                  areaSqm: farFloorArea(design),
                  waiting: missingText(farMissing(design)),
                },
              ]}
            />
            <ParkingRequirementCard
              query={toParkingQuery(address.pnu, design)}
              waiting={missingText(parkingMissing(design))}
            />
            <section className='flex flex-col gap-3'>
              <div className='text-base font-semibold text-gray-900'>
                상세 조회 결과
              </div>
              <LandInfoCollapse address={address} design={design} />
            </section>
          </>
        )}
      </main>
    </div>
  )
}

export default LandReviewPage
