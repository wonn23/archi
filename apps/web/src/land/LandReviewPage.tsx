import MainNav from '@/components/MainNav'
import AddressSearch from '@/address/components/AddressSearch'
import AddressTable from '@/address/components/AddressTable'
import {useSearchJusoQuery} from '@/address/juso.queries'
import {useSearchHistoryStore} from '@/address/searchHistory.store'
import NumberInput from '@/components/NumberInput'
import LandInfoCollapse from '@/land/components/LandInfoCollapse'
import LandSummary from '@/land/components/LandSummary'
import LandUseActivitySelect from '@/land/components/LandUseActivitySelect'
import {
  type DesignValues,
  editedSiteArea,
  missingText,
  parkingMissing,
  registerArea,
  toParkingQuery,
} from '@/land/designValues'
import {useLandRegisterQuery} from '@/land/land.queries'
import {QueryState} from '@/land/components/QueryState'
import {useDebouncedValue} from '@/lib/useDebouncedValue'
import ParkingRequirementCard from '@/parking-requirements/components/ParkingRequirementCard'
import type {Address} from '@archi/types'
import {
  App as AntdApp,
  Button,
  Card,
  ConfigProvider,
  Empty,
  Flex,
  Form,
} from 'antd'
import {useEffect, useMemo, useState} from 'react'

/** 주소 검색 카드에서 Form이 관리하는 값. */
interface LandReviewFormValues extends DesignValues {
  keyword: string
}

const INITIAL_VALUES: LandReviewFormValues = {keyword: '', landUseNm: ''}

/** 입력칸 label. 카드의 소제목(주소 검색·용도 선택)과 같은 글자 모양을 쓴다. */
const FieldLabel = ({children}: {children: string}) => (
  <span className='text-sm font-medium text-gray-900'>{children}</span>
)

const LandReviewPage = () => {
  const [form] = Form.useForm<LandReviewFormValues>()
  const values = Form.useWatch([], form) ?? INITIAL_VALUES
  // 용도 칸은 주소를 검색한 뒤에 생기므로, 그 전에는 landUseNm이 없다.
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
  const [searchKeyword, setSearchkeyword] = useState('')
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  })
  const [isAddressSearchOpen, setIsAddressSearchOpen] = useState(false)
  const {keywords, addKeyword, removeKeyword, clearKeywords} =
    useSearchHistoryStore()
  const {message} = AntdApp.useApp()
  const jusoQuery = useSearchJusoQuery({
    keyword: searchKeyword,
    currentPage: pagination.current,
    countPerPage: pagination.pageSize,
    hstryYn: 'N',
    firstSort: 'none',
    addInfoYn: 'N',
  })
  const {data, isFetching, isError, refetch} = jusoQuery

  // 토지대장 면적을 처음 값으로 넣는다. 사용자가 먼저 넣은 값은 덮어쓰지 않고, 나중에 지워도 다시 채우지 않는다.
  useEffect(() => {
    if (registeredArea !== null && form.getFieldValue('siteArea') == null) {
      form.setFieldValue('siteArea', registeredArea)
    }
  }, [form, pnu, registeredArea])

  const handleSearchKeyword = (value: string) => {
    const trimmed = value.trim()
    if (trimmed) addKeyword(trimmed)

    try {
      // 실패한 검색을 같은 검색어로 다시 누르면 queryKey가 같아 요청이 나가지 않으므로 직접 다시 조회한다.
      if (isError && value === searchKeyword && pagination.current === 1) {
        refetch()
      }
      setSearchkeyword(value)
      setIsAddressSearchOpen(true)
      // 새 검색은 항상 1페이지부터 보여 준다.
      setPagination((prev) => ({...prev, current: 1}))
    } catch (error) {
      message.error((error as Error).message)
    }
  }

  const handleSelectAddress = (selected: Address) => {
    setIsAddressSearchOpen(false)
    form.setFieldValue('keyword', selected.roadAddress)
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
        <Card>
          <div className='flex flex-col gap-3'>
            <div>
              <div className='text-base font-semibold text-gray-900'>
                주소 검색
              </div>
              <div className='text-sm text-gray-500'>
                주소를 고르면 토지특성·토지이용계획·토지이용규제 정보를 자동으로
                조회합니다.
              </div>
            </div>
            {/* label과 입력칸 사이 간격(기본 8px)을 줄인다. */}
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
                className='flex flex-col gap-3'
              >
                <Form.Item name='keyword' noStyle>
                  <AddressSearch
                    onSearch={handleSearchKeyword}
                    recentKeywords={keywords}
                    onRemoveKeyword={removeKeyword}
                    onClearKeywords={clearKeywords}
                  />
                </Form.Item>

                {data && (
                  <Flex vertical>
                    <div className='text-base font-semibold text-gray-900'>
                      용도 선택
                    </div>
                    <div className='text-sm text-gray-500'>
                      <div>
                        토지이용규제 행위제한을 조회할 용도를 목록에서
                        선택해주세요.
                      </div>
                    </div>

                    <Form.Item
                      name='landUseNm'
                      validateStatus={address ? undefined : 'error'}
                      help={
                        address
                          ? undefined
                          : '주소를 선택한 후 검색할 수 있습니다.'
                      }
                    >
                      <LandUseActivitySelect disabled={!address} />
                    </Form.Item>
                  </Flex>
                )}
                <div className='grid grid-cols-2 gap-4 md:grid-cols-4'>
                  <Form.Item
                    name='groundFloors'
                    label={<FieldLabel>지상 층수</FieldLabel>}
                  >
                    <NumberInput precision={0} />
                  </Form.Item>
                  <Form.Item
                    name='basementFloors'
                    label={<FieldLabel>지하 층수</FieldLabel>}
                  >
                    <NumberInput precision={0} />
                  </Form.Item>
                  <Form.Item
                    name='grossFloorArea'
                    label={<FieldLabel>연면적</FieldLabel>}
                  >
                    <NumberInput suffix='m²' step={100} />
                  </Form.Item>
                  <Form.Item
                    name='parkingFloorArea'
                    label={<FieldLabel>연면적 중 주차장 면적</FieldLabel>}
                  >
                    <NumberInput suffix='m²' step={100} />
                  </Form.Item>
                  <Form.Item
                    name='farExcludedGroundArea'
                    label={<FieldLabel>용적률 산정 제외 지상 면적</FieldLabel>}
                  >
                    <NumberInput suffix='m²' step={100} />
                  </Form.Item>
                  <Form.Item
                    name='siteArea'
                    label={<FieldLabel>대지면적</FieldLabel>}
                  >
                    <NumberInput
                      suffix='m²'
                      step={100}
                      min={0.01}
                      placeholder={
                        registeredArea === null
                          ? undefined
                          : `토지대장 ${registeredArea.toLocaleString()}`
                      }
                    />
                  </Form.Item>
                  <Form.Item
                    name='buildingHeight'
                    label={<FieldLabel>건물 높이</FieldLabel>}
                  >
                    <NumberInput suffix='m' step={0.1} />
                  </Form.Item>
                  <Form.Item
                    name='northBoundaryDistance'
                    label={<FieldLabel>정북 경계까지 거리</FieldLabel>}
                  >
                    <NumberInput suffix='m' step={0.1} />
                  </Form.Item>
                </div>
              </Form>
            </ConfigProvider>
          </div>
        </Card>

        {searchKeyword && isAddressSearchOpen && (
          <QueryState query={jusoQuery}>
            {(data) => (
              <AddressTable
                data={data.items}
                loading={isFetching}
                pagination={{
                  ...pagination,
                  total: data.totalCount,
                  showSizeChanger: true,
                  pageSizeOptions: [10, 20, 50, 100],
                  showTotal: (total) => `검색 결과 ${total.toLocaleString()}건`,
                }}
                onPageChange={(current, pageSize) =>
                  setPagination({current, pageSize})
                }
                onSelect={handleSelectAddress}
              />
            )}
          </QueryState>
        )}
        {data && !isAddressSearchOpen && (
          <Button onClick={() => setIsAddressSearchOpen(true)}>
            검색 결과 다시 보기
          </Button>
        )}
        {address ? (
          <>
            <LandSummary address={address} landUseNm={landUseNm} />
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
        ) : (
          <Card>
            <Empty
              className='py-12'
              description='검토할 대지의 주소를 검색해 주세요'
            />
          </Card>
        )}
      </main>
    </div>
  )
}

export default LandReviewPage
