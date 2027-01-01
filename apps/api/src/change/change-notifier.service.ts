import {toErrorReason} from '@/common/utils/error-reason'
import {LawVersion} from '@/law/entities/law-version.entity'
import {LawChunkService} from '@/law/law-chunk.service'
import type {LegalCheckFailure} from '@archi/types'
import {Injectable, Logger} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import {InjectRepository} from '@nestjs/typeorm'
import {groupBy, keyBy, sumBy, uniqBy} from 'lodash'
import type {Repository} from 'typeorm'
import {ChangeDiffService} from './change-diff.service'
import {ChangeQueryService} from './change-query.service'
import type {ChangeState} from './change-state.service'
import {SlackService} from './slack.service'
import {type BaselineSummary, toSlackMessage} from './utils/slack-message'
import type {VersionPair} from './utils/version-diff'

const isAfter = (id: string, other: string): boolean =>
  BigInt(id) > BigInt(other)

/** 알릴 개정을 고르고 하루치를 묶어 슬랙으로 한 번 보낸다. */
@Injectable()
export class ChangeNotifierService {
  private readonly logger = new Logger(ChangeNotifierService.name)

  constructor(
    private readonly config: ConfigService,
    private readonly slack: SlackService,
    private readonly diffService: ChangeDiffService,
    private readonly queryService: ChangeQueryService,
    private readonly lawChunkService: LawChunkService,
    @InjectRepository(LawVersion)
    private readonly lawVersionRepository: Repository<LawVersion>,
  ) {}

  /** 저장된 버전 가운데 가장 큰 번호. 하나도 없으면 0 */
  async findLastVersionId(): Promise<string> {
    const [last] = await this.lawVersionRepository.find({
      select: {id: true},
      order: {id: 'DESC'},
      take: 1,
    })
    return last?.id ?? '0'
  }

  /** 새로 찾은 버전과, 오늘까지 시행됐는데 규칙을 아직 재확인하지 않은 버전을 알릴 목록에 더한다. */
  async addWaiting(state: ChangeState, today: string): Promise<ChangeState> {
    const {lastVersionId, remindedThrough, waiting} = state
    const versions = await this.lawVersionRepository.find()
    // 처음 수집한 법은 시행 예정 버전이 함께 들어와도 새 개정이 아니다
    const added = Object.values(groupBy(versions, 'lawId')).flatMap((items) => {
      const isKnownLaw = items.some(({id}) => !isAfter(id, lastVersionId))
      return isKnownLaw
        ? items.filter(({id}) => isAfter(id, lastVersionId))
        : []
    })
    const pairs = await this.diffService.findPairs(today)
    const enforced = pairs.filter(({next}) => {
      const {id, effectiveDate} = next
      const isEnforcedNow =
        effectiveDate > remindedThrough && effectiveDate <= today
      return isEnforcedNow && !isAfter(id, lastVersionId)
    })
    const changes = await this.queryService.toChanges(enforced, today)
    const reminders = changes.filter(({rules}) => rules.length > 0)
    return {
      ...state,
      lastVersionId: await this.findLastVersionId(),
      remindedThrough: today,
      // 아직 보내지 못한 새 개정이 그사이 시행됐으면 한 번만 알린다
      waiting: uniqBy(
        [
          ...waiting,
          ...added.map(({id}) => ({versionId: id, isReminder: false})),
          ...reminders.map(({id}) => ({versionId: id, isReminder: true})),
        ],
        'versionId',
      ),
    }
  }

  /**
   * 알릴 목록을 슬랙으로 한 번 보내고, 아직 알리지 못한 것을 남긴 상태를 돌려준다. 보내지 못하면 모두 남겨 다음에 다시 보낸다.
   * 본문을 아직 받지 못한 버전은 무엇이 바뀌었는지 몰라 보내지 않고 남긴다.
   * 임베딩이 빠진 법은 다시 임베딩할 때까지 확인할 때마다 알린다.
   */
  async notify(
    state: ChangeState,
    failures: LegalCheckFailure[],
    today: string,
    isPrintOnly = false,
  ): Promise<{message: string | null; state: ChangeState}> {
    const {waiting, baselineVersionId} = state
    const versions = keyBy(await this.lawVersionRepository.find(), 'id')
    const pending = waiting.filter(
      ({versionId}) => versions[versionId]?.contentSavedAt === null,
    )
    const isReminder = new Map(
      waiting.map((notice) => [notice.versionId, notice.isReminder]),
    )
    const pairs = await this.diffService.findPairs(today)
    const changes = await this.queryService.toChanges(
      pairs.filter(({next}) => isReminder.has(next.id)),
      today,
    )
    const message = toSlackMessage({
      notices: changes.map((change) => ({
        change,
        isReminder: isReminder.get(change.id) ?? false,
      })),
      baseline:
        baselineVersionId === null
          ? null
          : await this.summarize(
              pairs.filter(({next}) => !isAfter(next.id, baselineVersionId)),
              today,
            ),
      failures,
      unembeddedLaws: await this.findUnembeddedLawNames(),
      webUrl: this.webUrl(),
    })
    const sent = {
      ...state,
      waiting: pending,
      baselineVersionId: null,
      slackFailure: null,
    }
    if (message === null) return {message, state: sent}
    if (isPrintOnly) return {message, state}
    const slackFailure = await this.send(message)
    return {message, state: slackFailure ? {...state, slackFailure} : sent}
  }

  /** 확인 작업 전체가 멈췄을 때. 알리지 않으면 개정이 없는 날과 구분할 수 없다. */
  async notifyFailure(failure: LegalCheckFailure): Promise<void> {
    await this.send(
      toSlackMessage({
        notices: [],
        failures: [failure],
        webUrl: this.webUrl(),
      })!,
    )
  }

  private async summarize(
    pairs: VersionPair<LawVersion>[],
    today: string,
  ): Promise<BaselineSummary | null> {
    if (pairs.length === 0) return null
    const changes = await this.queryService.toChanges(pairs, today)
    return {
      changeCount: changes.length,
      articleCount: sumBy(changes, ({articles}) => articles.length),
      changes: changes.filter(({rules}) => rules.length > 0),
    }
  }

  // 임베딩 모델을 정하지 않은 서버에서도 개정은 알려야 하므로, 찾지 못하면 기록만 남긴다
  private async findUnembeddedLawNames(): Promise<string[]> {
    const laws = await this.lawChunkService
      .findUnembeddedLaws()
      .catch((error: unknown) => {
        this.logger.error(
          `임베딩이 빠진 법을 찾지 못했습니다: ${toErrorReason(error)}`,
        )
        return []
      })
    return laws.map(({name}) => name)
  }

  private webUrl(): string | null {
    return this.config.get<string>('WEB_URL')?.trim() || null
  }

  // 실패한 이유를 돌려준다. 보냈으면 null
  private async send(message: string): Promise<string | null> {
    if (!this.slack.isConfigured()) return '슬랙 웹훅 주소가 없음'
    const slackFailure = await this.slack
      .send(message)
      .then(() => null)
      .catch((error: unknown) => toErrorReason(error))
    if (slackFailure) this.logger.error(`슬랙 전송 실패: ${slackFailure}`)
    return slackFailure
  }
}
