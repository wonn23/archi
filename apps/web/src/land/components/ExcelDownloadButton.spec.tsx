import {useSiteReviews} from '@/land/useSiteReviews'
import {useRegulationLimitsQuery} from '@/regulation-limits/regulationLimits.queries'
import type {Address} from '@archi/types'
import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'
import {useLandDetailQuery} from '@/land/land.queries'
import {ExcelDownloadButton} from './ExcelDownloadButton'

const address: Address = {
  id: 'sample',
  pnu: '1111111111100010001',
  roadAddress: '예시로 1',
  jibunAddress: '예시동 1-1',
  zipCode: '',
  buildingName: '',
}
const plansKey = ['land-use-plans', address.pnu]
const lawsKey = ['land-use-laws', '11111', ['zone']]

const createClient = () => {
  // 검토 화면에서 이미 조회한 상태를 그대로 넘긴다.
  const client = new QueryClient({
    defaultOptions: {queries: {refetchOnMount: false, retryOnMount: false}},
  })
  client.setQueryData(['land-characteristics', address.pnu], {pnu: address.pnu})
  client.setQueryData(plansKey, [{prposAreaDstrcCode: 'zone'}])
  client.setQueryData(lawsKey, [])
  client.setQueryData(
    ['land-use-regulations', '11111', ['zone'], '업무시설'],
    [],
  )
  return client
}

const renderPage = (
  client: QueryClient,
  landUseNm = '업무시설',
  selected = address,
) => {
  const Review = () => {
    const queries = useLandDetailQuery(selected.pnu, landUseNm)
    const plan = {landUseNm}
    const reviews = useSiteReviews(null, plan)
    const limits = useRegulationLimitsQuery(null)
    return (
      <ExcelDownloadButton
        report={{
          plan,
          reviews,
          limits,
          errors: {},
          registeredArea: null,
          ready: true,
        }}
        address={selected}
        queries={queries}
      />
    )
  }
  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <Review />
    </QueryClientProvider>,
  )
}

describe('대지 검토에서 바로 내려받기', () => {
  it.each(['업무시설', ''])(
    '용도 "%s"에서 다운로드 버튼 하나만 제공한다',
    (use) => {
      const html = renderPage(createClient(), use)
      expect(html).toContain('aria-label="Excel 다운로드"')
      expect(html).toContain('>Excel<')
      expect(html).toContain('anticon-download')
      expect(html).toContain('설계개요, 법규 검토, 근거 조문')
      expect(html).not.toContain('검토로 돌아가기')
      expect(html.match(/<button/g)).toHaveLength(1)
    },
  )
})
