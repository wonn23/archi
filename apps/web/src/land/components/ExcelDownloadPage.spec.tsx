import type {Address} from '@archi/types'
import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'
import {useLandDetailQuery} from '@/land/land.queries'
import ExcelDownloadPage from './ExcelDownloadPage'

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
    return (
      <ExcelDownloadPage
        address={selected}
        queries={queries}
        landUseNm={landUseNm}
        onBack={() => {}}
      />
    )
  }
  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <Review />
    </QueryClientProvider>,
  )
}

const downloadDisabled = (html: string) =>
  /<button[^>]*aria-describedby="excel-scope excel-readiness"[^>]*>/
    .exec(html)?.[0]
    .includes('disabled=""')

describe('대지 자료 Excel', () => {
  it('현재 용도의 네 자료가 모두 조회되면 빈 조회 결과도 포함해 내려받을 수 있다', () => {
    const html = renderPage(createClient())
    expect(html).toContain('예시로 1')
    expect(html).toContain('업무시설')
    expect(html).toContain('준비 완료 4 / 4')
    const names = ['토지특성', '토지이용계획', '규제 법령정보', '행위제한정보']
    const order = names.map((name) => html.indexOf(name))
    expect(order).not.toContain(-1)
    expect(order).toEqual([...order].sort((a, b) => a - b))
    expect(html).toContain('시트명 ‘법령정보’')
    expect(html).toContain('조회 결과가 없어 열 제목만 포함됩니다.')
    expect(html).toContain('건축계획과 설계 검토 결과는 포함되지 않습니다.')
    expect(html).toContain('4개 시트 내려받기')
    expect(downloadDisabled(html)).toBe(false)
  })

  it('용도가 비었거나 바뀌면 이전 용도의 조회 결과로 파일을 만들지 않는다', () => {
    const client = createClient()
    const missing = renderPage(client, '')
    expect(missing).toContain('건물 용도를 선택하세요')
    expect(missing).toContain('입력 필요')
    expect(downloadDisabled(missing)).toBe(true)
    const pending = renderPage(client, '단독주택')
    expect(pending).toContain('준비 완료 3 / 4')
    expect(pending).toContain('조회 중')
    expect(downloadDisabled(pending)).toBe(true)
  })

  it('대지 식별번호가 없으면 주소 재선택을 안내한다', () => {
    const html = renderPage(createClient(), '업무시설', {...address, pnu: null})
    expect(html).toContain('대지 식별번호(PNU)')
    expect(downloadDisabled(html)).toBe(true)
  })

  it('용도지역·지구가 없으면 후속 조회가 불가능한 이유를 설명한다', () => {
    const client = createClient()
    client.setQueryData(plansKey, [])
    const html = renderPage(client)
    expect(html).toContain('용도지역·지구가 없어')
    expect(downloadDisabled(html)).toBe(true)
  })

  it('기존 데이터가 남아 있어도 실패한 시트만 재조회할 수 있고 출력은 막는다', async () => {
    const client = createClient()
    await expect(
      client.query({
        queryKey: lawsKey,
        queryFn: () => Promise.reject(new Error('원자료 응답 오류')),
        retry: false,
      }),
    ).rejects.toThrow('원자료 응답 오류')
    const html = renderPage(client)
    expect(html).toContain('규제 법령정보 다시 조회')
    expect(html).not.toContain('토지이용계획 다시 조회')
    expect(html).toContain('원자료 응답 오류')
    expect(downloadDisabled(html)).toBe(true)
  })
})
