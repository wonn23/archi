import {LawNotFoundError, LawResponseError} from '@/common/errors/law.error'
import {isAbolished} from '@/common/constants/revision-types'
import {seoulToday} from '@/common/utils/seoul-today'
import {LawVersionProvision} from '@/law/entities/law-version-provision.entity'
import {LawVersion} from '@/law/entities/law-version.entity'
import {Law, type LawKind} from '@/law/entities/law.entity'
import {ProvisionText} from '@/law/entities/provision-text.entity'
import {Provision} from '@/law/entities/provision.entity'
import {
  findMovedVersions,
  toWholeTextHash,
  type VersionItem,
  versionKey,
} from '@/law/utils/law-versions'
import {
  DELETED_HASH,
  type ProvisionContent,
  type ProvisionDraft,
  toProvisionContent,
  WHOLE_LAW_PATH,
} from '@/law/utils/provision-draft'
import {withoutPassedVersions} from '@/law/utils/passed-versions'
import {Injectable} from '@nestjs/common'
import {InjectDataSource} from '@nestjs/typeorm'
import {uniqBy} from 'lodash'
import {type DataSource, type EntityManager, In, IsNull, Not} from 'typeorm'
import {AnnexParserService} from './annex-parser.service'
import {LawFileStoreService} from './law-file-store.service'

export interface CollectResult {
  lawId: string
  /** 시행 중이거나 시행 예정이라 저장한 버전 수 */
  versionCount: number
  /** 이번에 본문을 저장한 버전의 시행일 */
  savedDates: string[]
}

export interface LawHistory {
  kind: LawKind
  officialId: string
  name: string
  /** 법제처가 정한 약칭. 법령에만 있다 */
  abbreviation?: string | null
  /** 자치법규만 적는다 */
  regionCode?: string
  /** 지난 버전까지 든 전체 연혁. 전부개정된 때를 알아내는 데만 쓰고 저장하지 않는다 */
  history: VersionItem[]
  /** 저장할 버전. 시행 중이거나 시행 예정인 것이다 */
  versions: VersionItem[]
}

/** 법제처에서 받은 버전 하나의 본문 */
export interface VersionContent {
  rawResponse: object
  drafts: ProvisionDraft[]
}

type FetchContent = (version: LawVersion) => Promise<VersionContent>

// 삭제됐거나 폐지된 자리에 잇는 글
const DELETED_TEXT = {
  title: '',
  body: '',
  items: [],
  files: [],
  contentHash: DELETED_HASH,
}

/** 법령·행정규칙·자치법규의 연혁과 본문을 DB에 저장한다. 세 종류가 함께 쓰고 법제처는 부르지 않는다. */
@Injectable()
export class LawStoreService {
  constructor(
    private readonly fileStore: LawFileStoreService,
    @InjectDataSource() private readonly db: DataSource,
    private readonly annexParser: AnnexParserService,
  ) {}

  /**
   * 수집을 실행하고 확인한 시각을 남긴다. 목록 조회부터 실패해도 개정 확인이 멈춘 이유를 남긴다.
   * 아직 저장한 적 없는 법이면 남길 행이 없다
   */
  async track(
    law: Pick<Law, 'kind'> & Partial<Pick<Law, 'name' | 'officialId'>>,
    collect: () => Promise<CollectResult>,
  ): Promise<CollectResult> {
    const laws = this.db.getRepository(Law)
    const result = await collect().catch(async (error: unknown) => {
      const lastError =
        error instanceof Error ? error.message : '법을 저장하지 못했습니다'
      await laws.update(law, {lastError})
      throw error
    })
    await laws.update(result.lawId, {
      lastCheckedAt: new Date(),
      lastError: null,
    })
    return result
  }

  /**
   * 시행 중이거나 시행 예정인 버전만 저장하고, 본문이 없는 것을 받아 저장한다. 지난 버전은 목록도 저장하지 않는다.
   * 본문을 이미 저장한 버전은 다시 받지 않으므로, 실패하면 다시 실행하면 된다.
   */
  async save(
    law: LawHistory,
    fetchContent: FetchContent,
  ): Promise<CollectResult> {
    const {kind, officialId, name, versions, history} = law
    LawNotFoundError.assert(
      versions.length > 0,
      `시행 중이거나 시행 예정인 버전이 없습니다: ${name}`,
    )
    const {lawId, unresolved} = await this.db.transaction((manager) =>
      this.saveVersions(manager, law),
    )
    const wantedKeys = new Set(versions.map(versionKey))
    const pending = await this.db.getRepository(LawVersion).find({
      where: {lawId, contentSavedAt: IsNull()},
      order: {effectiveDate: 'ASC', promulgatedDate: 'ASC'},
    })
    const savedDates: string[] = []
    for (const version of pending) {
      const {id, serialNo, effectiveDate, revisionType} = version
      if (!wantedKeys.has(versionKey(version))) continue
      if (isAbolished(revisionType)) {
        await this.saveAbolished(lawId, id)
      } else {
        const folder = `${kind}/${officialId}/${serialNo}/${effectiveDate.replaceAll('-', '')}`
        const {rawResponse, drafts} = await fetchContent(version)
        await this.fileStore.saveRaw(folder, rawResponse)
        const fetched = await this.fetchFiles(lawId, folder, drafts)
        // 별표 여러 개를 파일 하나로 올리는 것은 자치법규뿐이다
        const contents =
          kind === '자치법규'
            ? await this.annexParser.splitBundles(fetched)
            : fetched
        await this.db.transaction((manager) =>
          this.saveContent(manager, lawId, id, contents),
        )
      }
      savedDates.push(effectiveDate)
    }
    await this.db.transaction((manager) =>
      this.saveWholeTexts(manager, lawId, history),
    )
    // 받은 것은 모두 저장한 뒤에 알린다. 옛 행을 두면 적힌 시행일부터 시행 중으로 보므로 사람이 봐야 한다
    const dates = unresolved.map(({effectiveDate}) => effectiveDate).join(', ')
    LawResponseError.assert(
      unresolved.length === 0,
      `시행 예정이던 버전이 법제처 목록에서 빠졌습니다(시행일 ${dates})`,
    )
    return {
      lawId,
      versionCount: versions.length,
      savedDates,
    }
  }

  /**
   * 최신공포본만 보고 확인을 마쳐도 되는지. 새 버전이 없는 법의 전체 연혁을 매일 받지 않으려고 본다.
   * 지난 확인이 실패했거나 저장한 시행 예정 버전이 최신공포본에 없으면, 빠진 버전이 있을 수 있어 전체 연혁을 봐야 한다.
   */
  async isUpToDate(
    lawId: string,
    latest: readonly Pick<VersionItem, 'serialNo' | 'effectiveDate'>[],
  ): Promise<boolean> {
    // 같은 실행에서 다시 확인할 때도 방금 적은 실패를 보도록 DB에서 읽는다
    const {lastError} = await this.db
      .getRepository(Law)
      .findOneByOrFail({id: lawId})
    const saved = await this.db.getRepository(LawVersion).findBy({lawId})
    const savedKeys = new Set(
      saved
        .filter(({contentSavedAt}) => contentSavedAt !== null)
        .map(versionKey),
    )
    const latestKeys = latest.map(versionKey)
    const today = seoulToday()
    const isLastCheckOk = lastError === null
    const isLatestSaved =
      latestKeys.length > 0 && latestKeys.every((key) => savedKeys.has(key))
    const isUpcomingListed = saved
      .filter(({effectiveDate}) => effectiveDate > today)
      .every((version) => latestKeys.includes(versionKey(version)))
    return isLastCheckOk && isLatestSaved && isUpcomingListed
  }

  private async saveVersions(
    manager: EntityManager,
    law: LawHistory,
  ): Promise<{lawId: string; unresolved: LawVersion[]}> {
    const {kind, officialId, name, versions} = law
    const {abbreviation = null, regionCode = ''} = law
    const key = {kind, officialId}
    await manager.upsert(
      Law,
      {...key, name, abbreviation, regionCode, isTracked: true},
      ['kind', 'officialId'],
    )
    const {id: lawId} = await manager.findOneByOrFail(Law, key)
    const today = seoulToday()
    // 지난 것으로 보기로 한 버전은 versions에 없으므로, 시행 전이라도 목록에서 빠진 것으로 보지 않는다
    const saved = withoutPassedVersions(
      key,
      await manager.findBy(LawVersion, {lawId}),
      today,
    )
    // 시행 전에 시행일이 바뀌면 새 행을 넣지 않고 있던 행의 시행일을 고친다
    const {moved, unresolved} = findMovedVersions(saved, versions, today)
    for (const {id, effectiveDate} of moved) {
      await manager.update(LawVersion, id, {effectiveDate})
    }
    await manager.upsert(
      LawVersion,
      uniqBy(versions, versionKey).map((version) => ({...version, lawId})),
      ['lawId', 'serialNo', 'effectiveDate'],
    )
    return {lawId, unresolved}
  }

  // 폐지 버전은 본문이 와도 쓰지 않고, 지금까지 저장한 모든 자리를 없어진 것으로 잇는다
  private async saveAbolished(
    lawId: string,
    lawVersionId: string,
  ): Promise<void> {
    await this.db.transaction(async (manager) => {
      const provisions = await manager.findBy(Provision, {
        lawId,
        path: Not(WHOLE_LAW_PATH),
      })
      await this.saveContent(
        manager,
        lawId,
        lawVersionId,
        provisions.map(({path}) => ({path, ...DELETED_TEXT})),
      )
    })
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

  private async saveContent(
    manager: EntityManager,
    lawId: string,
    lawVersionId: string,
    contents: ProvisionContent[],
  ): Promise<void> {
    await this.linkTexts(manager, lawId, lawVersionId, contents)
    await manager.update(LawVersion, lawVersionId, {contentSavedAt: new Date()})
  }

  // 자리와 글은 이미 있으면 그 행을 그대로 쓴다. 바뀌지 않은 조는 여러 버전이 같은 글을 가리킨다
  private async linkTexts(
    manager: EntityManager,
    lawId: string,
    lawVersionId: string,
    contents: ProvisionContent[],
  ): Promise<void> {
    if (contents.length === 0) return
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
  }

  // 본문을 저장한 버전 가운데 '전체' 글이 없는 버전에 잇는다. 조 번호 없이 법 이름만 적은 위임이 여기에 붙는다
  private async saveWholeTexts(
    manager: EntityManager,
    lawId: string,
    history: VersionItem[],
  ): Promise<void> {
    const versions = await manager.findBy(LawVersion, {lawId})
    const linked = await manager.find(LawVersionProvision, {
      select: {id: true, lawVersionId: true},
      where: {provision: {lawId, path: WHOLE_LAW_PATH}},
    })
    const linkedIds = new Set(linked.map(({lawVersionId}) => lawVersionId))
    const missing = versions.filter(
      ({id, contentSavedAt}) => contentSavedAt !== null && !linkedIds.has(id),
    )
    for (const version of missing) {
      const {id, name, revisionType} = version
      const text = isAbolished(revisionType)
        ? DELETED_TEXT
        : {
            ...DELETED_TEXT,
            title: name,
            body: name,
            contentHash: toWholeTextHash(version, history),
          }
      await this.linkTexts(manager, lawId, id, [
        {path: WHOLE_LAW_PATH, ...text},
      ])
    }
  }
}
