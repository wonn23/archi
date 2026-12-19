import {type ArgumentsHost, BadRequestException, Logger} from '@nestjs/common'
import type {HttpAdapterHost} from '@nestjs/core'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {GlobalExceptionFilter} from './global-exception.filter'
import {VworldConnectionError} from './vworld.error'

const reply = vi.fn()
const adapterHost = {
  httpAdapter: {reply, getRequestUrl: () => '/api/test'},
} as unknown as HttpAdapterHost
const host = {
  switchToHttp: () => ({getRequest: () => ({}), getResponse: () => ({})}),
} as unknown as ArgumentsHost

const handle = (error: unknown) => {
  new GlobalExceptionFilter(adapterHost).catch(error, host)
  const [, body, status] = reply.mock.lastCall!
  return {body, status}
}

describe('GlobalExceptionFilter', () => {
  const log = vi.spyOn(Logger.prototype, 'error')

  beforeEach(() => {
    log.mockImplementation(() => {})
  })
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('fejl 오류는 statusCode와 클래스 이름으로 응답하고 붙인 값은 로그에만 남긴다', () => {
    const error = (() => {
      try {
        VworldConnectionError.assert(false, undefined, {status: 503})
      } catch (caught) {
        return caught
      }
    })()

    expect(handle(error)).toEqual({
      status: 502,
      body: {
        statusCode: 502,
        message: '브이월드 서버에 연결하지 못했습니다',
        error: 'VworldConnectionError',
        path: '/api/test',
        timestamp: expect.any(String),
      },
    })
    expect(log.mock.lastCall?.[0]).toContain('"status":503')
  })

  it('검증 오류의 메시지 배열을 중첩 없이 담는다', () => {
    const {body, status} = handle(new BadRequestException(['pnu가 필요합니다']))

    expect(status).toBe(400)
    expect(body.message).toEqual(['pnu가 필요합니다'])
    expect(log).not.toHaveBeenCalled()
  })

  it('statusCode가 있는 4xx 오류는 상태 코드를 유지한다', () => {
    const error = Object.assign(new Error('잘못된 JSON'), {statusCode: 400})

    expect(handle(error).status).toBe(400)
  })

  it('예상하지 못한 오류는 원래 메시지를 숨기고 로그에 남긴다', () => {
    const {body, status} = handle(new Error('비밀 정보'))

    expect(status).toBe(500)
    expect(body.message).toBe('Internal server error')
    expect(log).toHaveBeenCalledOnce()
  })
})
