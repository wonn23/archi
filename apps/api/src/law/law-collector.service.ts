import {LawNotFoundError, LawResponseError} from '@/common/errors/law.error'
import {LAW_STATUSES, type LawStatus} from '@/common/constants/law-statuses'
import {toDate} from '@/common/utils/open-law-response'
import {LawApiClient} from '@/law-open-api/law-api.client'
import {type LawSearchItem, toLawVersion} from '@/law-open-api/utils/law'
import {LawVersionProvision} from '@/law/entities/law-version-provision.entity'
import {LawVersion} from '@/law/entities/law-version.entity'
import {Law} from '@/law/entities/law.entity'
import {ProvisionText} from '@/law/entities/provision-text.entity'
import {Provision} from '@/law/entities/provision.entity'
import {
  type ProvisionContent,
  type ProvisionDraft,
  toLawProvisions,
  toProvisionContent,
} from '@/law/utils/law-provisions'
import {Injectable} from '@nestjs/common'
import {InjectDataSource} from '@nestjs/typeorm'
import {type DataSource, type EntityManager, In, IsNull} from 'typeorm'
import {LawFileStoreService} from './law-file-store.service'

export interface CollectResult {
  lawId: string
  /** 연혁 목록에 있는 버전 수 */
  versionCount: number
  /** 이번에 본문을 저장한 버전의 시행일 */
  savedDates: string[]
}

// 지난 버전은 목록만 저장하고 본문은 받지 않는다
const CONTENT_STATUSES: LawStatus[] = ['현행', '시행예정']

@Injectable()
export class LawCollectorService {
  constructor(
    private readonly lawApiClient: LawApiClient,
    private readonly fileStore: LawFileStoreService,
    @InjectDataSource() private readonly db: DataSource,
  ) {}

  /**
   * 이름이 정확히 같은 법령의 연혁을 모두 저장하고, 현행과 시행예정 버전의 본문을 저장한다.
   * 본문을 이미 저장한 버전은 다시 받지 않으므로, 실패하면 다시 실행하면 된다.
   */
  async collect(name: string): Promise<CollectResult> {
    const officialId = await this.findOfficialId(name)
    const items = await this.fetchHistory(name, officialId)
    const lawId = await this.db.transaction((manager) =>
      this.saveHistory(manager, name, officialId, items),
    )
    const laws = this.db.getRepository(Law)
    const savedDates = await this.saveContents(lawId, officialId, items).catch(
      async (error: unknown) => {
        const lastError =
          error instanceof Error ? error.message : '본문을 저장하지 못했습니다'
        await laws.update(lawId, {lastError})
        throw error
      },
    )
    await laws.update(lawId, {lastCheckedAt: new Date(), lastError: null})
    return {lawId, versionCount: items.length, savedDates}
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

  private async saveHistory(
    manager: EntityManager,
    name: string,
    officialId: string,
    items: LawSearchItem[],
  ): Promise<string> {
    const key = {kind: '법령' as const, officialId}
    await manager.upsert(Law, {...key, name, isTracked: true}, [
      'kind',
      'officialId',
    ])
    const {id: lawId} = await manager.findOneByOrFail(Law, key)
    const versions = items.map((item) => {
      const version = toLawVersion(item)
      return {
        lawId,
        serialNo: version.serialNo,
        name: version.name,
        promulgationNo: version.promulgationNo,
        promulgatedDate: version.promulgationDate,
        effectiveDate: version.effectiveDate,
        revisionType: version.revisionType,
      }
    })
    await manager.upsert(LawVersion, versions, [
      'lawId',
      'serialNo',
      'effectiveDate',
    ])
    return lawId
  }

  private async saveContents(
    lawId: string,
    officialId: string,
    items: LawSearchItem[],
  ): Promise<string[]> {
    const wanted = new Set(
      items
        .filter((item) =>
          CONTENT_STATUSES.some((status) => status === item.현행연혁코드),
        )
        .map((item) => `${item.법령일련번호}|${toDate(item.시행일자)}`),
    )
    const pending = await this.db.getRepository(LawVersion).find({
      where: {lawId, contentSavedAt: IsNull()},
      order: {effectiveDate: 'ASC', promulgatedDate: 'ASC'},
    })
    const savedDates: string[] = []
    for (const version of pending) {
      const {id, serialNo, effectiveDate} = version
      if (!wanted.has(`${serialNo}|${effectiveDate}`)) continue
      const enforcedOn = effectiveDate.replaceAll('-', '')
      const {body, rawResponse} = await this.lawApiClient.getContent(
        serialNo,
        enforcedOn,
      )
      const {법령ID, 시행일자} = body.기본정보
      LawResponseError.assert(
        법령ID === officialId && toDate(시행일자) === effectiveDate,
        '요청한 버전과 다른 본문이 왔습니다',
      )
      const folder = `법령/${officialId}/${serialNo}/${enforcedOn}`
      await this.fileStore.saveRaw(folder, rawResponse)
      const contents = await this.fetchFiles(
        lawId,
        folder,
        toLawProvisions(body),
      )
      await this.db.transaction((manager) =>
        this.saveContent(manager, lawId, id, contents),
      )
      savedDates.push(effectiveDate)
    }
    return savedDates
  }

  // 별표 파일과 그림을 보관한다. 같은 글을 이미 저장했으면 그 행의 파일을 함께 쓰므로 받지 않는다.
  // 하나라도 받지 못하면 실패시켜, 파일이 빠진 버전을 다 받은 것으로 보이지 않게 한다
  private async fetchFiles(
    lawId: string,
    folder: string,
    drafts: ProvisionDraft[],
  ): Promise<ProvisionContent[]> {
    const saved = await this.db.getRepository(ProvisionText).find({
      select: {id: true, contentHash: true, provision: {id: true, path: true}},
      relations: {provision: true},
      where: {provision: {lawId}},
    })
    const savedKeys = new Set(
      saved.map(
        ({provision, contentHash}) => `${provision.path}|${contentHash}`,
      ),
    )
    const contents: ProvisionContent[] = []
    for (const draft of drafts) {
      const {path, contentHash, attachments} = draft
      const isSaved = savedKeys.has(`${path}|${contentHash}`)
      const files = isSaved
        ? []
        : await this.fileStore.saveAttachments(folder, path, attachments)
      contents.push(toProvisionContent(draft, files))
    }
    return contents
  }

  // 자리와 글은 이미 있으면 그 행을 그대로 쓴다. 바뀌지 않은 조는 여러 버전이 같은 글을 가리킨다
  private async saveContent(
    manager: EntityManager,
    lawId: string,
    lawVersionId: string,
    contents: ProvisionContent[],
  ): Promise<void> {
    await manager
      .createQueryBuilder()
      .insert()
      .into(Provision)
      .values(contents.map(({path}) => ({lawId, path})))
      .orIgnore()
      .execute()
    const provisions = await manager.findBy(Provision, {
      lawId,
      path: In(contents.map(({path}) => path)),
    })
    const provisionIds = new Map(provisions.map(({path, id}) => [path, id]))
    const texts = contents.map(({path, ...text}) => ({
      ...text,
      provisionId: provisionIds.get(path)!,
    }))
    await manager
      .createQueryBuilder()
      .insert()
      .into(ProvisionText)
      .values(texts)
      .orIgnore()
      .execute()
    const savedTexts = await manager.find(ProvisionText, {
      select: {id: true, provisionId: true, contentHash: true},
      where: {provisionId: In([...provisionIds.values()])},
    })
    const textIds = new Map(
      savedTexts.map(({id, provisionId, contentHash}) => [
        `${provisionId}|${contentHash}`,
        id,
      ]),
    )
    await manager.insert(
      LawVersionProvision,
      texts.map(({provisionId, contentHash}) => ({
        lawVersionId,
        provisionId,
        textId: textIds.get(`${provisionId}|${contentHash}`)!,
        origin: '원문' as const,
      })),
    )
    await manager.update(LawVersion, lawVersionId, {contentSavedAt: new Date()})
  }
}
