import {JusoConnectionError} from '@/common/errors/juso.error'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {fetchJson} from './fetch-json'

const KEY = 'SECRET-KEY-1234'
const URL_WITH_KEY = `https://example.com/api?confmKey=${KEY}`

const stubFetch = (impl: () => Promise<unknown>) => {
  vi.stubGlobal('fetch', vi.fn(impl))
}

/** fetch가 던지는 모양의 예외. message와 cause에 키가 든 URL이 담긴다. */
const networkFailure = (): Error => {
  const cause = Object.assign(
    new Error(`connect ECONNREFUSED ${URL_WITH_KEY}`),
    {
      code: 'ECONNREFUSED',
    },
  )
  return new TypeError(`fetch failed: ${URL_WITH_KEY}`, {cause})
}

/** 던져진 오류를 잡아 돌려준다. 던지지 않으면 테스트가 실패한다. */
const catchError = async (promise: Promise<unknown>): Promise<Error> => {
  try {
    await promise
  } catch (error) {
    return error as Error
  }
  throw new Error('오류가 던져지지 않았습니다')
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('fetchJson', () => {
  it('정상 응답이면 JSON 본문을 돌려준다', async () => {
    stubFetch(async () => new Response('{"a":1}'))

    await expect(fetchJson(URL_WITH_KEY, JusoConnectionError)).resolves.toEqual(
      {a: 1},
    )
  })

  it('네트워크 예외가 나면 연결 오류를 던지고 원인 분류를 붙인다', async () => {
    stubFetch(async () => {
      throw networkFailure()
    })

    const error = await catchError(fetchJson(URL_WITH_KEY, JusoConnectionError))

    expect(error).toBeInstanceOf(JusoConnectionError)
    expect(error).toMatchObject({
      statusCode: 502,
      reason: 'TypeError',
      code: 'ECONNREFUSED',
    })
    expect(error).not.toHaveProperty('status')
  })

  it('응답이 없어 시간이 초과되면 TimeoutError로 분류한다', async () => {
    stubFetch(async () => {
      throw new DOMException('The operation timed out.', 'TimeoutError')
    })

    const error = await catchError(fetchJson(URL_WITH_KEY, JusoConnectionError))

    expect(error).toBeInstanceOf(JusoConnectionError)
    expect(error).toMatchObject({reason: 'TimeoutError'})
  })

  it('호출할 때 타임아웃 신호를 함께 넘긴다', async () => {
    const fetchMock = vi.fn(async () => new Response('{}'))
    vi.stubGlobal('fetch', fetchMock)

    await fetchJson(URL_WITH_KEY, JusoConnectionError)

    expect(fetchMock).toHaveBeenCalledWith(URL_WITH_KEY, {
      signal: expect.any(AbortSignal),
    })
  })

  it('HTTP 오류 상태면 연결 오류를 던지고 상태를 오류에 붙인다', async () => {
    stubFetch(async () => ({ok: false, status: 503}))

    const error = await catchError(fetchJson(URL_WITH_KEY, JusoConnectionError))

    expect(error).toBeInstanceOf(JusoConnectionError)
    expect(error).toMatchObject({status: 503})
  })

  it('연결 오류의 메시지·속성·스택에 인증키가 남지 않는다', async () => {
    stubFetch(async () => {
      throw networkFailure()
    })

    const error = await catchError(fetchJson(URL_WITH_KEY, JusoConnectionError))

    expect(error.message).not.toContain(KEY)
    expect(JSON.stringify({...error})).not.toContain(KEY)
    expect(error.stack).not.toContain(KEY)
  })

  it('본문이 JSON이 아니면 원문 문자열을 돌려준다', async () => {
    stubFetch(
      async () => new Response('<html><h2>미신청된 접근입니다.</h2></html>'),
    )

    await expect(fetchJson(URL_WITH_KEY, JusoConnectionError)).resolves.toBe(
      '<html><h2>미신청된 접근입니다.</h2></html>',
    )
  })

  it('응답 헤더의 charset이 EUC-KR이면 한글을 EUC-KR로 읽는다', async () => {
    const euckrHangul = new Uint8Array([0xc7, 0xd1, 0xb1, 0xdb]) // '한글'
    stubFetch(
      async () =>
        new Response(euckrHangul, {
          headers: {'content-type': 'text/xml;charset=euc-kr'},
        }),
    )

    await expect(fetchJson(URL_WITH_KEY, JusoConnectionError)).resolves.toBe(
      '한글',
    )
  })

  it.each(['application/json', 'application/json;charset=없는이름'])(
    'charset이 없거나 모르는 이름이면 UTF-8로 읽는다(%s)',
    async (contentType) => {
      stubFetch(async () => ({
        ok: true,
        status: 200,
        headers: {get: () => contentType},
        arrayBuffer: async () => new TextEncoder().encode('{"a":"한글"}'),
      }))

      await expect(
        fetchJson(URL_WITH_KEY, JusoConnectionError),
      ).resolves.toEqual({a: '한글'})
    },
  )

  describe('재시도', () => {
    const OPTIONS = {timeoutMs: 100, retries: 3}
    const timeout = () => new DOMException('시간 초과', 'TimeoutError')

    it('응답이 없으면 다시 시도해 받은 본문을 돌려준다', async () => {
      const fetchMock = vi
        .fn()
        .mockRejectedValueOnce(timeout())
        .mockResolvedValueOnce(new Response('', {status: 404}))
        .mockResolvedValueOnce(new Response('{"a":1}'))
      vi.stubGlobal('fetch', fetchMock)

      await expect(
        fetchJson(URL_WITH_KEY, JusoConnectionError, OPTIONS),
      ).resolves.toEqual({a: 1})
      expect(fetchMock).toHaveBeenCalledTimes(3)
    })

    it('첫 시도 뒤 최대 3회까지만 다시 시도하고 마지막 오류를 던진다', async () => {
      const fetchMock = vi.fn().mockRejectedValue(timeout())
      vi.stubGlobal('fetch', fetchMock)

      const error = await catchError(
        fetchJson(URL_WITH_KEY, JusoConnectionError, OPTIONS),
      )

      expect(error).toMatchObject({reason: 'TimeoutError'})
      expect(fetchMock).toHaveBeenCalledTimes(4)
    })

    it('본문을 읽다가 끊겨도 연결 오류로 보고 다시 시도한다', async () => {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          headers: new Headers(),
          arrayBuffer: async () => {
            throw timeout()
          },
        })
        .mockResolvedValueOnce(new Response('{"a":1}'))
      vi.stubGlobal('fetch', fetchMock)

      await expect(
        fetchJson(URL_WITH_KEY, JusoConnectionError, OPTIONS),
      ).resolves.toEqual({a: 1})
    })

    it.each([
      ['다시 시도해도 같은 결과인 상태(400)', 400, OPTIONS],
      ['재시도를 정하지 않은 호출', 503, {}],
    ])('%s는 한 번만 부른다', async (_, status, options) => {
      const fetchMock = vi.fn(async () => new Response('', {status}))
      vi.stubGlobal('fetch', fetchMock)

      await catchError(fetchJson(URL_WITH_KEY, JusoConnectionError, options))

      expect(fetchMock).toHaveBeenCalledTimes(1)
    })
  })
})
