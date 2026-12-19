import type {ConfigService} from '@nestjs/config'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {DataGoService} from './data-go.service'
import {DataGoConnectionError} from '@/common/errors/data-go.error'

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

describe('DataGoService 연결 실패', () => {
  afterEach(() => vi.unstubAllGlobals())

  const search = () =>
    new DataGoService({get: () => 'KEY'} as unknown as ConfigService).getLandUseRegulations({
      areaCd: '11380',
      ucodeList: ['UQA100'],
      landUseNm: '단독주택',
    })

  it('요청에 제한 시간을 걸고, 시간이 넘으면 원인을 남긴 연결 오류를 던진다', async () => {
    const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) => {
      throw new DOMException('시간 초과', 'TimeoutError')
    })
    vi.stubGlobal('fetch', fetchMock)

    const error = await search().catch((e) => e)

    expect(fetchMock.mock.calls[0]![1]?.signal).toBeInstanceOf(AbortSignal)
    expect(error).toBeInstanceOf(DataGoConnectionError)
    expect(error).toMatchObject({reason: 'TimeoutError'})
  })

  it('연결 실패는 원인 코드만 남기고 키가 든 원본 메시지는 버린다', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('serviceKey=KEY', {cause: {code: 'ECONNREFUSED'}})
    })

    const error = await search().catch((e) => e)

    expect(error).toBeInstanceOf(DataGoConnectionError)
    expect(error).toMatchObject({reason: 'TypeError', code: 'ECONNREFUSED'})
    expect(JSON.stringify(error) + error.message).not.toContain('KEY')
  })

  it('본문을 받다가 끊기면 응답 형식 오류가 아니라 연결 오류를 던진다', async () => {
    const broken = new ReadableStream({
      start: (controller) =>
        controller.error(new TypeError('terminated', {cause: {code: 'UND_ERR_SOCKET'}})),
    })
    vi.stubGlobal('fetch', async () => new Response(broken))

    const error = await search().catch((e) => e)

    expect(error).toBeInstanceOf(DataGoConnectionError)
    expect(error).toMatchObject({status: 200, code: 'UND_ERR_SOCKET'})
  })
})
