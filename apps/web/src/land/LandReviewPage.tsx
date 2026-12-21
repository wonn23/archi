import AddressSearch from '@/address/components/AddressSearch'
import AddressTable from '@/address/components/AddressTable'
import {useSearchJusoQuery} from '@/address/juso.queries'
import {useSearchHistoryStore} from '@/address/searchHistory.store'
import LandInfoCollapse from '@/land/components/LandInfoCollapse'
import LandSummary from '@/land/components/LandSummary'
import LandUseActivitySelect from '@/land/components/LandUseActivitySelect'
import {QueryState} from '@/land/components/QueryState'
import type {Address} from '@archi/types'
import {App as AntdApp, Button, Card, Empty, Flex} from 'antd'
import {useState} from 'react'
import {Link} from 'react-router'

const LandReviewPage = () => {
  const [keyword, setKeyword] = useState('')
  const [searchKeyword, setSearchkeyword] = useState('')
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  })
  const [landUseNm, setLandUseNm] = useState('')
  const [isAddressSearchOpen, setIsAddressSearchOpen] = useState(false)
  const [address, setAddress] = useState<Address | null>(null)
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

  const handleChangeKeyword = (keyword: string) => {
    setKeyword(keyword)
  }

  const handleSelectAddress = (address: Address) => {
    setIsAddressSearchOpen(false)
    setKeyword(address.roadAddress)
    setAddress(address)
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
          <nav className='ml-auto flex gap-4'>
            <Link
              to='/regulation-limit-rules'
              className='text-sm text-gray-600 hover:text-blue-600'
            >
              건폐율·용적률 규칙
            </Link>
            <Link
              to='/building-ordinance-clauses'
              className='text-sm text-gray-600 hover:text-blue-600'
            >
              건축조례 조문
            </Link>
          </nav>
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
            <AddressSearch
              value={keyword}
              onChange={handleChangeKeyword}
              onSearch={handleSearchKeyword}
              recentKeywords={keywords}
              onRemoveKeyword={removeKeyword}
              onClearKeywords={clearKeywords}
            />
            {data && (
              <Flex vertical>
                <div>
                  <div className='text-base font-semibold text-gray-900'>
                    용도 선택
                  </div>
                  <div className='text-sm text-gray-500'>
                    <p className='text-red-500'>
                      주소를 선택한 후 검색할 수 있습니다.
                    </p>
                    토지이용규제 행위제한을 조회할 용도를 목록에서 선택해주세요.
                  </div>
                </div>
                <LandUseActivitySelect
                  value={landUseNm}
                  onChange={setLandUseNm}
                  disabled={!address}
                />
              </Flex>
            )}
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
            <section className='flex flex-col gap-3'>
              <div className='text-base font-semibold text-gray-900'>
                상세 조회 결과
              </div>
              <LandInfoCollapse address={address} landUseNm={landUseNm} />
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
