import {LAW_STATUSES, type LawStatus} from '@/common/constants/law-statuses'
import {LawNotFoundError, LawResponseError} from '@/common/errors/law.error'
import {toDate} from '@/common/utils/open-law-response'
import {seoulToday} from '@/common/utils/seoul-today'
import {LawApiClient} from '@/law-open-api/law-api.client'
import {type LawSearchItem, toLawVersion} from '@/law-open-api/utils/law'
import type {LawVersion} from '@/law/entities/law-version.entity'
import {toLawProvisions} from '@/law/utils/law-provisions'
import type {Law} from '@/law/entities/law.entity'
import {
  findAbolition,
  type VersionItem,
  versionInForce,
  versionKey,
} from '@/law/utils/law-versions'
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
      return this.saveHistory(officialId, name)
    })
  }

  /** 이미 저장한 법령의 새 버전을 저장한다. 법령ID로 찾으므로 이름이 바뀌었거나 폐지된 것도 안다. */
  async update(law: Law): Promise<CollectResult> {
    const {officialId, name} = law
    return this.store.track({kind: '법령', officialId}, () =>
      this.saveHistory(officialId, name),
    )
  }

  private async saveHistory(
    officialId: string,
    savedName: string,
  ): Promise<CollectResult> {
    const items = await this.fetchHistory(officialId)
    const history = items.map(toVersionItem)
    const current = items
      .filter(({현행연혁코드}) =>
        CONTENT_STATUSES.some((status) => status === 현행연혁코드),
      )
      .map(toVersionItem)
    // 폐지되면 현행·시행예정에서 빠지고 연혁의 마지막에 폐지로 남는다
    const abolition = current.length === 0 ? findAbolition(history) : undefined
    const versions = abolition ? [abolition] : current
    const inForce = versionInForce(versions, seoulToday())
    const name = inForce?.name ?? savedName
    const abbreviation = items
      .map(toLawVersion)
      .find(
        (item) => inForce && versionKey(item) === versionKey(inForce),
      )?.abbreviation
    return this.store.save(
      {kind: '법령', officialId, name, abbreviation, history, versions},
      (version) => this.fetchContent(officialId, version),
    )
  }

  private async findOfficialId(name: string): Promise<string> {
    const {items} = await this.lawApiClient.searchAll(name, CONTENT_STATUSES)
    const found = items.find((item) => item.법령명한글 === name)
    LawNotFoundError.assert(found, `이름이 같은 법령이 없습니다: ${name}`)
    return found.법령ID
  }

  // 이름을 비우고 법령ID만 주면 옛 이름의 버전까지 온다.
  // 일부만 받은 목록으로는 어느 버전이 시행 중인지 판단할 수 없어 실패시킨다
  private async fetchHistory(officialId: string): Promise<LawSearchItem[]> {
    const {items, isComplete} = await this.lawApiClient.searchAll(
      '',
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
