import {setTimeout} from 'node:timers/promises'
import {
  SlackConnectionError,
  SlackResponseError,
} from '@/common/errors/slack.error'
import {failureKind} from '@/common/http/fetch-json'
import {Injectable, Logger} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'

const TIMEOUT_MS = 10_000

/** 429인데 Retry-After가 없거나 숫자가 아니면 기다리는 시간(초) */
const DEFAULT_RETRY_AFTER = 1

/** 429일 때 기다리는 최대 시간(초). 이보다 길면 다음 확인 때 다시 보낸다 */
const MAX_RETRY_AFTER = 600

// 슬랙이 본문에 적는 오류 이름(no_service, invalid_payload 등). 이 모양일 때만 기록한다
const SLACK_ERROR_NAME = /^[a-z_]{1,40}$/

/**
 * 슬랙 수신 웹훅으로 메시지를 보낸다.
 * 웹훅 주소는 비밀번호와 같다. 원본 예외의 message에는 주소가 들어 있을 수 있어 분류만 남긴다.
 */
@Injectable()
export class SlackService {
  private readonly logger = new Logger(SlackService.name)
  private isMissingLogged = false

  constructor(private readonly config: ConfigService) {}

  /** 웹훅 주소가 있는지. 없으면 로그에 한 번만 남긴다. */
  isConfigured(): boolean {
    if (this.webhookUrl()) return true
    if (!this.isMissingLogged) this.logger.warn('슬랙 설정 없음')
    this.isMissingLogged = true
    return false
  }

  /** 메시지를 보낸다. 429면 Retry-After만큼 기다려 한 번만 더 보내고, 그 밖의 오류는 바로 다시 보내지 않는다. */
  async send(text: string): Promise<void> {
    const response = await this.post(text)
    if (response.status !== 429) return this.assertOk(response)
    const seconds = Number(response.headers.get('retry-after') ?? '')
    const retryAfter = seconds > 0 ? seconds : DEFAULT_RETRY_AFTER
    if (retryAfter > MAX_RETRY_AFTER) return this.assertOk(response)
    await setTimeout(retryAfter * 1000)
    return this.assertOk(await this.post(text))
  }

  private webhookUrl(): string {
    return this.config.get<string>('SLACK_WEBHOOK_URL')?.trim() ?? ''
  }

  private post(text: string): Promise<Response> {
    return fetch(this.webhookUrl(), {
      method: 'POST',
      headers: {'content-type': 'application/json; charset=utf-8'},
      body: JSON.stringify({text, unfurl_links: false, unfurl_media: false}),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    }).catch((error) => {
      throw new SlackConnectionError(undefined, failureKind(error))
    })
  }

  // 성공은 HTTP 200과 본문 ok다. JSON이 아닌 글자로 온다
  private async assertOk(response: Response): Promise<void> {
    const {status} = response
    const body = await response.text().catch((error) => {
      throw new SlackConnectionError(undefined, {status, ...failureKind(error)})
    })
    SlackResponseError.assert(
      status === 200 && body.trim() === 'ok',
      undefined,
      {
        status,
        ...(SLACK_ERROR_NAME.test(body.trim()) && {reason: body.trim()}),
      },
    )
  }
}
