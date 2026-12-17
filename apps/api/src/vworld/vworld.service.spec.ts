import type {ConfigService} from '@nestjs/config'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {VworldService} from './vworld.service'
import {
  VworldConnectionError,
  VworldResponseError,
} from '@/common/errors/vworld.error'

describe('VworldService 외부 호출', () => {
  afterEach(() => vi.unstubAllGlobals())

  const search = () =>
    new VworldService({
      get: () => 'KEY',
    } as unknown as ConfigService).getLandUsePlans({pnu: '1138010100100010000'})

  it('요청에 제한 시간을 걸고, 시간이 넘으면 원인을 남긴 연결 오류를 던진다', async () => {
    const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) => {
      throw new DOMException('시간 초과', 'TimeoutError')
    })
    vi.stubGlobal('fetch', fetchMock)

    const error = await search().catch((e) => e)

    expect(fetchMock.mock.calls[0]![1]?.signal).toBeInstanceOf(AbortSignal)
    expect(error).toBeInstanceOf(VworldConnectionError)
    expect(error).toMatchObject({reason: 'TimeoutError'})
  })

  it('연결 실패는 원인 코드만 남기고 키가 든 원본 메시지는 버린다', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('key=KEY', {cause: {code: 'ECONNREFUSED'}})
    })

    const error = await search().catch((e) => e)

    expect(error).toMatchObject({reason: 'TypeError', code: 'ECONNREFUSED'})
    expect(JSON.stringify(error) + error.message).not.toContain('KEY')
  })

  it('HTTP 오류 상태는 상태 코드를 남긴 연결 오류를 던진다', async () => {
    vi.stubGlobal('fetch', async () => new Response('', {status: 503}))

    const error = await search().catch((e) => e)

    expect(error).toBeInstanceOf(VworldConnectionError)
    expect(error).toMatchObject({status: 503})
  })

  it('본문을 받다가 끊기면 응답 형식 오류가 아니라 연결 오류를 던진다', async () => {
    const broken = new ReadableStream({
      start: (controller) =>
        controller.error(
          new TypeError('terminated', {cause: {code: 'UND_ERR_SOCKET'}}),
        ),
    })
    vi.stubGlobal('fetch', async () => new Response(broken))

    const error = await search().catch((e) => e)

    expect(error).toBeInstanceOf(VworldConnectionError)
    expect(error).toMatchObject({status: 200, code: 'UND_ERR_SOCKET'})
  })

  it('JSON이 아닌 본문은 응답 형식 오류를 던진다', async () => {
    vi.stubGlobal('fetch', async () => new Response('<html></html>'))

    await expect(search()).rejects.toBeInstanceOf(VworldResponseError)
  })
})
