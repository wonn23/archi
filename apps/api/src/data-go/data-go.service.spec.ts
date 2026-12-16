import type {ConfigService} from '@nestjs/config'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {DataGoService} from './data-go.service'

/** 요청의 지역지구코드마다 item 하나를 돌려주는 가짜 포털. */
const fakePortal = async (url: string) => {
  const codes = new URL(url).searchParams.get('ucodeList')!.split(',')
  const items = codes.map((code) => `<item><UCODE>${code}</UCODE></item>`).join('')
  return new Response(
    `<response><header><resultCode>0</resultCode></header><body><items>${items}</items></body></response>`,
    {headers: {'content-type': 'application/xml; charset=utf-8'}},
  )
}

describe('DataGoService.getLandUseRegulations', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('지역지구코드를 중복 없이 10개씩 나눠 조회하고 순서대로 합친다', async () => {
    const fetchMock = vi.fn(fakePortal)
    vi.stubGlobal('fetch', fetchMock)
    const service = new DataGoService({get: () => 'KEY'} as unknown as ConfigService)
    const codes = Array.from({length: 23}, (_, i) => `UQA${100 + i}`)

    const result = await service.getLandUseRegulations({
      areaCd: '11380',
      ucodeList: [...codes, codes[0]!],
      landUseNm: '단독주택',
    })

    const sizes = fetchMock.mock.calls.map(
      ([url]) => new URL(url).searchParams.get('ucodeList')!.split(',').length,
    )
    expect(sizes).toEqual([10, 10, 3])
    expect(result.map((item) => item.ucode)).toEqual(codes)
  })
})
