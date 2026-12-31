import {
  ChatBusyError,
  ChatDailyLimitError,
  ChatVisitorDailyLimitError,
  ChatVisitorLimitError,
} from '@/common/errors/chat-limit.error'
import {Injectable} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'

const MINUTE_MS = 60_000
const VISITOR_MINUTE_LIMIT = 3
const VISITOR_DAILY_LIMIT = 20
// OpenRouter 무료 모델은 하루 50번까지라 그보다 조금 적게 둔다
const DEFAULT_DAILY_LIMIT = 45
// 운영 서버의 메모리가 1GB라 한꺼번에 많이 받지 않는다
const CONCURRENT_LIMIT = 3

/**
 * 로그인이 없어도 답변 AI를 끝없이 부르지 못하게 질문 수를 센다. 환경 변수 CHAT_DAILY_LIMIT로 하루 전체 수를 정하고,
 * 0이면 질문을 받지 않는다. 날짜는 OpenRouter의 무료 한도와 같이 UTC 0시(한국 오전 9시)에 바뀐다.
 * api를 한 프로세스로 띄우므로 메모리에 세고, 다시 띄우면 0부터 센다.
 */
@Injectable()
export class ChatLimitService {
  private day = ''
  private total = 0
  private running = 0
  private visitors = new Map<string, {total: number; recent: number[]}>()

  constructor(private readonly config: ConfigService) {}

  /** 한도 안이면 세고 실행한다. 답변에 실패한 질문도 AI를 불렀을 수 있어 센 것을 되돌리지 않는다. */
  async run<T>(visitor: string, task: () => Promise<T>): Promise<T> {
    this.count(visitor)
    this.running += 1
    return task().finally(() => {
      this.running -= 1
    })
  }

  private count(visitor: string): void {
    const now = Date.now()
    this.startDay(new Date(now).toISOString().slice(0, 10))
    const {total, recent} = this.visitors.get(visitor) ?? {total: 0, recent: []}
    const lastMinute = recent.filter((time) => now - time < MINUTE_MS)
    ChatDailyLimitError.assert(this.total < this.dailyLimit)
    ChatVisitorDailyLimitError.assert(total < VISITOR_DAILY_LIMIT)
    ChatVisitorLimitError.assert(lastMinute.length < VISITOR_MINUTE_LIMIT)
    ChatBusyError.assert(this.running < CONCURRENT_LIMIT)
    this.total += 1
    this.visitors.set(visitor, {total: total + 1, recent: [...lastMinute, now]})
  }

  private startDay(day: string): void {
    if (this.day === day) return
    this.day = day
    this.total = 0
    this.visitors.clear()
  }

  // 잘못 적은 값으로 한도가 없어지지 않게 0 이상의 정수가 아니면 기본값을 쓴다
  private get dailyLimit(): number {
    const value = this.config.get<string>('CHAT_DAILY_LIMIT') ?? ''
    return /^\d+$/.test(value) ? Number(value) : DEFAULT_DAILY_LIMIT
  }
}
