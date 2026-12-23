import {createServer, type Server} from 'node:http'
import type {AddressInfo} from 'node:net'
import {toErrorReason} from '@/common/utils/error-reason'
import {Logger} from '@nestjs/common'
import type {ConfigService} from '@nestjs/config'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {SlackService} from './slack.service'

// 실제 웹훅 대신 로컬 서버로 보낸다
const SECRET = 'T000/B000/secretsecret'

interface Reply {
  status: number
  body: string
  headers?: Record<string, string>
}

let server: Server
let url: string
let replies: Reply[]
let received: {body: string; at: number}[]

beforeEach(async () => {
  replies = []
  received = []
  server = createServer((request, response) => {
    let body = ''
    request.on('data', (chunk) => (body += chunk))
    request.on('end', () => {
      received.push({body, at: Date.now()})
      const reply = replies.shift() ?? {status: 200, body: 'ok'}
      response.writeHead(reply.status, reply.headers).end(reply.body)
    })
  })
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/services/${SECRET}`
})

afterEach(async () => {
  vi.restoreAllMocks()
  await new Promise((done) => server.close(done))
})

const create = (webhookUrl: string | undefined = url) =>
  new SlackService({get: () => webhookUrl} as unknown as ConfigService)

const failureOf = (service: SlackService): Promise<unknown> =>
  service.send('글').then(
    () => null,
    (error: unknown) => error,
  )

const expectNoSecret = (error: unknown) => {
  const {message, stack, cause} = error as Error
  const all =
    JSON.stringify([error, message, stack, cause]) + toErrorReason(error)
  expect(all).not.toContain('secretsecret')
}

describe('SlackService', () => {
  it('200과 본문 ok면 성공이고 글을 JSON으로 보낸다', async () => {
    await create().send('법령 개정 1건')
    expect(received).toHaveLength(1)
    expect(JSON.parse(received[0].body)).toMatchObject({text: '법령 개정 1건'})
  })

  it('200이어도 본문이 ok가 아니면 실패다', async () => {
    replies = [{status: 200, body: '<html>로그인</html>'}]
    expect(toErrorReason(await failureOf(create()))).toBe(
      'SlackResponseError(200)',
    )
  })

  it('429면 Retry-After만큼 기다려 한 번 더 보낸다', async () => {
    replies = [{status: 429, body: '', headers: {'retry-after': '1'}}]
    await create().send('글')
    expect(received).toHaveLength(2)
    expect(received[1].at - received[0].at).toBeGreaterThanOrEqual(950)
  })

  it('두 번째도 429면 더 보내지 않고 실패한다', async () => {
    const limited = {
      status: 429,
      body: 'rate_limited',
      headers: {'retry-after': '1'},
    }
    replies = [limited, limited]
    expect(toErrorReason(await failureOf(create()))).toBe(
      'SlackResponseError(429, rate_limited)',
    )
    expect(received).toHaveLength(2)
  })

  it('Retry-After가 10분보다 길면 기다리지 않고 실패한다', async () => {
    replies = [{status: 429, body: '', headers: {'retry-after': '3600'}}]
    expect(toErrorReason(await failureOf(create()))).toBe(
      'SlackResponseError(429)',
    )
    expect(received).toHaveLength(1)
  })

  it('4xx는 다시 보내지 않고 오류 이름만 남긴다', async () => {
    replies = [{status: 404, body: 'no_service'}]
    const error = await failureOf(create())
    expect(toErrorReason(error)).toBe('SlackResponseError(404, no_service)')
    expect(received).toHaveLength(1)
    expectNoSecret(error)
  })

  it('응답 본문에 웹훅 주소가 있어도 남기지 않는다', async () => {
    replies = [{status: 403, body: `invalid ${url}`}]
    const error = await failureOf(create())
    expect(toErrorReason(error)).toBe('SlackResponseError(403)')
    expectNoSecret(error)
  })

  it('연결하지 못하면 원인 분류만 남기고 웹훅 주소는 남기지 않는다', async () => {
    const error = await failureOf(
      create(`http://127.0.0.1:1/services/${SECRET}`),
    )
    expect(toErrorReason(error)).toContain('SlackConnectionError')
    expectNoSecret(error)
  })

  it('주소 형식이 잘못돼도 그 주소를 남기지 않는다', async () => {
    const error = await failureOf(create(`hooks slack/${SECRET}`))
    expect(toErrorReason(error)).toContain('SlackConnectionError')
    expectNoSecret(error)
  })

  it('웹훅 주소가 없으면 로그에 한 번만 남긴다', () => {
    const warn = vi.spyOn(Logger.prototype, 'warn').mockReturnValue()
    const service = create('')
    expect(service.isConfigured()).toBe(false)
    expect(service.isConfigured()).toBe(false)
    expect(warn).toHaveBeenCalledTimes(1)
  })
})
