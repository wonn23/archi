import {JusoConnectionError} from '@/common/errors/juso.error'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {fetchJson} from './fetch-json'

const KEY = 'SECRET-KEY-1234'
const URL_WITH_KEY = `https://example.com/api?confmKey=${KEY}`

function stubFetch(impl: () => Promise<unknown>) {
  vi.stubGlobal('fetch', vi.fn(impl))
}

/** 던져진 오류를 잡아 돌려준다. 던지지 않으면 테스트가 실패한다. */
async function catchError(promise: Promise<unknown>): Promise<Error> {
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
    stubFetch(async () => ({ok: true, status: 200, json: async () => ({a: 1})}))

    await expect(fetchJson(URL_WITH_KEY, JusoConnectionError)).resolves.toEqual(
      {a: 1},
    )
  })

  it('네트워크 예외가 나면 연결 오류를 던지고 상태는 붙이지 않는다', async () => {
    stubFetch(async () => {
      throw new Error(`fetch failed: ${URL_WITH_KEY}`)
    })

    const error = await catchError(fetchJson(URL_WITH_KEY, JusoConnectionError))

    expect(error).toBeInstanceOf(JusoConnectionError)
    expect(error).toMatchObject({statusCode: 502, status: undefined})
  })

  it('HTTP 오류 상태면 연결 오류를 던지고 상태를 오류에 붙인다', async () => {
    stubFetch(async () => ({ok: false, status: 503}))

    const error = await catchError(fetchJson(URL_WITH_KEY, JusoConnectionError))

    expect(error).toBeInstanceOf(JusoConnectionError)
    expect(error).toMatchObject({status: 503})
  })

  it('연결 오류의 메시지·속성·스택에 인증키가 남지 않는다', async () => {
    stubFetch(async () => {
      throw new Error(`fetch failed: ${URL_WITH_KEY}`)
    })

    const error = await catchError(fetchJson(URL_WITH_KEY, JusoConnectionError))

    expect(error.message).not.toContain(KEY)
    expect(JSON.stringify({...error})).not.toContain(KEY)
    expect(error.stack).not.toContain(KEY)
  })

  it('본문이 JSON이 아니면 null을 돌려준다', async () => {
    stubFetch(async () => ({
      ok: true,
      status: 200,
      json: async () => {
        throw new SyntaxError('Unexpected token')
      },
    }))

    await expect(
      fetchJson(URL_WITH_KEY, JusoConnectionError),
    ).resolves.toBeNull()
  })
})
