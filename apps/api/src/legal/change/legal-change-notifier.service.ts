import {toErrorReason} from '@/common/utils/error-reason'
import {seoulToday} from '@/common/utils/seoul-today'
import {LegalChange} from '@/legal/change/entities/legal-change.entity'
import type {
  LegalSyncRun,
  SlackResult,
} from '@/legal/change/entities/legal-sync-run.entity'
import {
  type LegalChangeNotice,
  type SlackMessageInput,
  toSlackMessage,
} from '@/legal/change/utils/slack-message'
import {SlackService} from '@/legal/change/slack.service'
import type {LegalCheckFailure} from '@archi/types'
import {Injectable, Logger} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import {InjectRepository} from '@nestjs/typeorm'
import {partition} from 'lodash'
import {In, IsNull, Repository} from 'typeorm'
import {LegalChangeQueryService} from './legal-change-query.service'

export interface NotifyResult {
  slackResult: SlackResult
  /** 전송실패일 때만 있다. 오류 종류만 적고 웹훅 주소는 남기지 않는다 */
  slackError: string | null
}

@Injectable()
export class LegalChangeNotifierService {
  private readonly logger = new Logger(LegalChangeNotifierService.name)

  constructor(
    private readonly config: ConfigService,
    private readonly slack: SlackService,
    private readonly queryService: LegalChangeQueryService,
    @InjectRepository(LegalChange)
    private readonly changes: Repository<LegalChange>,
  ) {}

  /** 아직 알리지 않은 개정과 확인 실패를 하루 한 건으로 묶어 보낸다. 둘 다 없으면 변경사항 없음을 보낸다. 성공한 뒤에만 알린 일시를 적는다. */
  async notify(
    run: Pick<LegalSyncRun, 'failures' | 'checkedCount'>,
  ): Promise<NotifyResult> {
    const {failures, checkedCount} = run
    const notices = await this.findNotices()
    const result = await this.send({notices, failures, checkedCount})
    if (result.slackResult === '전송함') await this.markNotified(notices)
    return result
  }

  /** 개정을 확인하거나 읽는 일 자체가 실패했을 때 그 사실만 보낸다. DB를 쓰지 않는다. */
  notifyFailure(failure: LegalCheckFailure): Promise<NotifyResult> {
    return this.send({notices: [], failures: [failure], checkedCount: 0})
  }

  private async send(
    message: Omit<SlackMessageInput, 'webUrl'>,
  ): Promise<NotifyResult> {
    const text = toSlackMessage({
      ...message,
      webUrl: this.config.get<string>('WEB_URL')?.trim() || null,
    })
    if (!this.slack.isConfigured()) {
      return {slackResult: '설정없음', slackError: null}
    }
    return this.slack
      .send(text)
      .then((): NotifyResult => ({slackResult: '전송함', slackError: null}))
      .catch((error: unknown): NotifyResult => {
        const slackError = toErrorReason(error)
        this.logger.error(`슬랙으로 보내지 못했습니다: ${slackError}`)
        return {slackResult: '전송실패', slackError}
      })
  }

  // 처음 알리는 개정과, 공포 때 알렸지만 시행일이 되도록 규칙을 재확인하지 않은 개정
  private async findNotices(): Promise<LegalChangeNotice[]> {
    const today = seoulToday()
    const pending = await this.changes.find({
      select: {id: true, notifiedAt: true, effectiveDate: true},
      where: [{notifiedAt: IsNull()}, {effectiveNotifiedAt: IsNull()}],
    })
    if (pending.length === 0) return []
    const {changes} = await this.queryService.getLegalChanges()
    const changeById = new Map(changes.map((change) => [change.id, change]))
    return pending.flatMap(
      ({id, notifiedAt, effectiveDate}): LegalChangeNotice[] => {
        const change = changeById.get(id)
        if (!change) return []
        if (notifiedAt === null) return [{change, isReminder: false}]
        return effectiveDate <= today && change.rules.length > 0
          ? [{change, isReminder: true}]
          : []
      },
    )
  }

  // 처음 알린 날이 이미 시행일 이후면 두 번 보내지 않도록 두 일시를 함께 적는다
  private async markNotified(
    notices: readonly LegalChangeNotice[],
  ): Promise<void> {
    const now = new Date()
    const [reminders, firsts] = partition(notices, 'isReminder')
    const [upcoming, effective] = partition(
      firsts,
      ({change}) => change.isUpcoming,
    )
    const idsOf = (items: readonly LegalChangeNotice[]) =>
      In(items.map(({change}) => change.id))
    await this.changes.manager.transaction(async (manager) => {
      await manager.update(
        LegalChange,
        {id: idsOf(reminders)},
        {effectiveNotifiedAt: now},
      )
      await manager.update(
        LegalChange,
        {id: idsOf(upcoming)},
        {notifiedAt: now},
      )
      await manager.update(
        LegalChange,
        {id: idsOf(effective)},
        {notifiedAt: now, effectiveNotifiedAt: now},
      )
    })
  }
}
