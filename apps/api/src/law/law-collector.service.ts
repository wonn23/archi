import {LAW_STATUSES, type LawStatus} from '@/common/constants/law-statuses'
import {LawNotFoundError, LawResponseError} from '@/common/errors/law.error'
import {toDate} from '@/common/utils/open-law-response'
import {LawApiClient} from '@/law-open-api/law-api.client'
import {type LawSearchItem, toLawVersion} from '@/law-open-api/utils/law'
import type {LawVersion} from '@/law/entities/law-version.entity'
import {toLawProvisions} from '@/law/utils/law-provisions'
import type {VersionItem} from '@/law/utils/law-versions'
import {Injectable} from '@nestjs/common'
import {
  type CollectResult,
  LawStoreService,
  type VersionContent,
} from './law-store.service'

// 지난 버전은 저장하지 않는다
const CONTENT_STATUSES: LawStatus[] = ['현행', '시행예정']

const toVersionItem = (item: LawSearchItem): VersionItem => {
  const version = toLawVersion(item)
  const {serialNo, name, promulgationNo, effectiveDate, revisionType} = version
  return {
    serialNo,
    name,
    promulgationNo,
    promulgatedDate: version.promulgationDate,
    effectiveDate,
    revisionType,
  }
}

/** 법령(법률·시행령·시행규칙)을 법제처에서 받아 저장한다. */
@Injectable()
export class LawCollectorService {
  constructor(
    private readonly lawApiClient: LawApiClient,
    private readonly store: LawStoreService,
  ) {}

  /** 이름이 정확히 같은 법령의 현행과 시행예정 버전을 저장한다. */
  async collect(name: string): Promise<CollectResult> {
    return this.store.track({kind: '법령', name}, async () => {
      const officialId = await this.findOfficialId(name)
      const items = await this.fetchHistory(name, officialId)
      const current = items.filter(({현행연혁코드}) =>
        CONTENT_STATUSES.some((status) => status === 현행연혁코드),
      )
      return this.store.save(
        {
          kind: '법령',
          officialId,
          name,
          history: items.map(toVersionItem),
          versions: current.map(toVersionItem),
        },
        (version) => this.fetchContent(officialId, version),
      )
    })
  }

  private async findOfficialId(name: string): Promise<string> {
    const {items} = await this.lawApiClient.searchAll(name, CONTENT_STATUSES)
    const found = items.find((item) => item.법령명한글 === name)
    LawNotFoundError.assert(found, `이름이 같은 법령이 없습니다: ${name}`)
    return found.법령ID
  }

  // 일부만 받은 목록으로는 어느 버전이 시행 중인지 판단할 수 없어 실패시킨다
  private async fetchHistory(
    name: string,
    officialId: string,
  ): Promise<LawSearchItem[]> {
    const {items, isComplete} = await this.lawApiClient.searchAll(
      name,
      [...LAW_STATUSES],
      officialId,
    )
    LawResponseError.assert(
      isComplete && items.every((item) => item.법령ID === officialId),
      '법령 연혁을 끝까지 받지 못했습니다',
    )
    return items
  }

  private async fetchContent(
    officialId: string,
    version: LawVersion,
  ): Promise<VersionContent> {
    const {serialNo, effectiveDate} = version
    const {body, rawResponse} = await this.lawApiClient.getContent(
      serialNo,
      effectiveDate.replaceAll('-', ''),
    )
    const {법령ID, 시행일자} = body.기본정보
    LawResponseError.assert(
      법령ID === officialId && toDate(시행일자) === effectiveDate,
      '요청한 버전과 다른 본문이 왔습니다',
    )
    return {rawResponse, drafts: toLawProvisions(body)}
  }
}
