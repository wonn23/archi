import type {LawSyncResult, OrdinanceSyncResult} from '@archi/types'
import {ABOLITION_TYPES, isAbolished} from '@/common/constants/revision-types'
import {LawNotFoundError, LawResponseError} from '@/common/errors/law.error'
import {toErrorReason} from '@/common/utils/error-reason'
import {seoulToday} from '@/common/utils/seoul-today'
import {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import {
  type DocumentContents,
  type FillResult,
  LegalDocumentService,
  type SavedVersion,
} from '@/legal/document/legal-document.service'
import {LawService} from '@/legal/law-open-api/law.service'
import {OrdinanceService} from '@/legal/law-open-api/ordinance.service'
import {type LawVersion, toLawVersion} from '@/legal/law-open-api/utils/law'
import {
  type OrdinanceSyncTarget,
  type OrdinanceVersion,
  toOrdinanceVersion,
} from '@/legal/law-open-api/utils/ordinance'
import {LAW_SYNC_TARGETS} from '@/legal/sync/utils/law-sync-targets'
import {LEGAL_PROVISION_LAWS} from '@/legal/sync/utils/legal-provision-laws'
import {
  toLawProvisions,
  toOrdinanceProvisions,
} from '@/legal/sync/utils/provisions'
import {
  findAbolished,
  selectOrdinanceVersions,
} from '@/legal/sync/utils/select-versions'
import {Injectable, Logger} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {uniq, uniqBy} from 'lodash'
import {In, IsNull, Not, Repository} from 'typeorm'

/** 저장하지 못한 법령·조례. 오류는 종류만 남긴다. 원본 예외에는 인증키가 든 URL이 있을 수 있다. */
export interface SyncFailure {
  target: string
  reason: string
}

export interface LegalProvisionSyncResult {
  saved: SavedVersion[]
  /** 이미 본문이 있어 받지 않은 버전 수 */
  skippedCount: number
  failures: SyncFailure[]
}

// 본문을 받지 않아도 되는 버전. 폐지 행의 본문은 폐지 전 조문이라 저장하지 않는다
const needsNoContent = (version: LegalDocument): boolean =>
  version.contentFetchedAt !== null || isAbolished(version.revisionType)

const toDateParam = (date: string): string => date.replaceAll('-', '')

const versionKey = (
  version: Pick<LegalDocument, 'serialNo' | 'effectiveDate'>,
): string => {
  const {serialNo, effectiveDate} = version
  return `${serialNo}|${effectiveDate}`
}

const toOrdinanceContents = (
  content: Awaited<ReturnType<OrdinanceService['getContent']>>,
): DocumentContents => {
  const {body, ...rest} = content
  return {...rest, ...toOrdinanceProvisions(body)}
}

const INCOMPLETE_LIST = {reason: '목록이 끝까지 오지 않음'}

@Injectable()
export class LegalSyncService {
  private readonly logger = new Logger(LegalSyncService.name)

  constructor(
    private readonly lawService: LawService,
    private readonly ordinanceService: OrdinanceService,
    private readonly documentService: LegalDocumentService,
    @InjectRepository(LegalDocument)
    private readonly documents: Repository<LegalDocument>,
  ) {}

  /** 조회 대상 법령을 시행예정·현행(nw=2,3)으로 조회해 저장한다. */
  async syncLaws(
    lawNames: readonly string[] = LAW_SYNC_TARGETS,
  ): Promise<LawSyncResult[]> {
    const results: LawSyncResult[] = []
    // 법제처 서버에 부담을 주지 않도록 한 법령씩 차례로 조회한다
    for (const lawName of lawNames) {
      const {versions} = await this.saveLawVersions(lawName)
      results.push({lawName, savedCount: versions.length})
    }
    return results
  }

  private async saveLawVersions(
    lawName: string,
  ): Promise<{versions: LawVersion[]; isComplete: boolean}> {
    const {items, isComplete} = await this.lawService.searchAll(lawName)
    if (!isComplete) this.logger.warn(`${lawName} 목록을 끝까지 받지 못함`)
    // 페이지가 겹쳐 온 중복을 뺀다
    const versions = uniqBy(
      items.filter((item) => item.법령명한글 === lawName).map(toLawVersion),
      versionKey,
    )
    if (versions.length > 0) await this.documentService.saveVersions(versions)
    return {versions, isComplete}
  }

  /**
   * 시행예정·현행에서 빠진 법령이 폐지됐는지 연혁에서 확인해, 폐지 버전이면 저장한다.
   * 연혁의 마지막 버전이 폐지가 아니면 다른 이유로 빠진 것이라 저장하지 않고 false를 돌려준다.
   */
  async syncAbolition(lawName: string): Promise<boolean> {
    const {items, isComplete} = await this.lawService.searchAll(lawName, [
      '연혁',
    ])
    // 빠진 버전이 있으면 어느 것이 마지막인지 알 수 없다
    LawResponseError.assert(isComplete, undefined, INCOMPLETE_LIST)
    const abolition = findAbolished(
      items.filter((item) => item.법령명한글 === lawName).map(toLawVersion),
    )
    if (!abolition) return false
    await this.documentService.saveVersions([abolition])
    return true
  }

  /** 조회 대상 자치법규의 최신공포본을 저장한다. */
  async syncOrdinances(
    targets: readonly OrdinanceSyncTarget[],
  ): Promise<OrdinanceSyncResult[]> {
    const results: OrdinanceSyncResult[] = []
    for (const target of targets) {
      const items = await this.ordinanceService.searchAll(target, '최신공포본')
      const versions = uniqBy(items.map(toOrdinanceVersion), 'serialNo')
      await this.documentService.saveVersions(versions)
      results.push({...target, savedCount: versions.length})
    }
    return results
  }

  /**
   * 대상 법령(현행·시행예정)과 조례의 본문을 조문으로 나눠 저장한다. 이미 저장한 버전은 다시 받지 않는다.
   * 법제처 서버에 부담을 주지 않도록 한 건씩 차례로 받고, 하나가 실패해도 나머지는 계속한다.
   * ordinanceSerialNos는 규칙이 근거로 쓰는 버전의 자치법규일련번호다.
   */
  async sync(
    ordinanceSerialNos: readonly string[],
  ): Promise<LegalProvisionSyncResult> {
    const result: LegalProvisionSyncResult = {
      saved: [],
      skippedCount: 0,
      failures: [],
    }
    const collect = async (
      target: string,
      run: () => Promise<(SavedVersion | null)[]>,
    ) => {
      const versions = await run().catch((error: unknown) => {
        const reason = toErrorReason(error)
        this.logger.warn(`${target} 저장 실패(${reason})`)
        result.failures.push({target, reason})
        return []
      })
      for (const version of versions) {
        if (version) result.saved.push(version)
        else result.skippedCount++
      }
    }

    for (const lawName of LEGAL_PROVISION_LAWS) {
      await collect(lawName, () => this.syncLaw(lawName))
    }
    for (const serialNo of uniq(ordinanceSerialNos)) {
      await collect(`자치법규일련번호 ${serialNo}`, () =>
        this.syncOrdinance(serialNo),
      )
    }
    return result
  }

  /**
   * 법령의 현행과 시행예정 버전을 모두 저장한다. 이미 있던 버전과 폐지는 null로 알린다.
   * 목록을 일부만 받았으면 받은 것은 저장하고 실패로 알린다.
   */
  async syncLaw(lawName: string): Promise<(SavedVersion | null)[]> {
    const {versions: listed, isComplete} = await this.saveLawVersions(lawName)
    LawResponseError.assert(
      isComplete || listed.length > 0,
      undefined,
      INCOMPLETE_LIST,
    )
    // 폐지되면 현행·시행예정 목록에서 빠지고 연혁에 폐지로 남는다
    LawNotFoundError.assert(
      listed.length > 0 || (await this.syncAbolition(lawName)),
    )
    const saved = await this.documents.find({
      where: [
        {kind: '법령', serialNo: In(listed.map(({serialNo}) => serialNo))},
        {kind: '법령', name: lawName, revisionType: In(ABOLITION_TYPES)},
      ],
      order: {effectiveDate: 'ASC'},
    })
    // 일련번호가 같아도 법제처 목록에 없는 시행일의 버전은 받지 않는다
    const listedKeys = new Set(listed.map(versionKey))
    const results = await this.saveContents(
      saved.filter(
        (version) =>
          listedKeys.has(versionKey(version)) ||
          isAbolished(version.revisionType),
      ),
    )
    LawResponseError.assert(isComplete, undefined, INCOMPLETE_LIST)
    return results
  }

  /**
   * 이미 저장한 조례에 새 버전이 있으면 본문을 저장한다.
   * 법제처의 최신공포본은 하나뿐이라, 지난 확인 뒤 두 번 이상 개정됐으면 사이의 버전을 전체버전에서 찾는다.
   * 폐지됐으면 폐지 행만 저장하고 본문은 받지 않는다.
   */
  async syncNewOrdinanceVersions(
    ordinanceId: string,
  ): Promise<(SavedVersion | null)[]> {
    const document = {kind: '자치법규', sourceId: ordinanceId} as const
    const known = await this.documents.find({
      where: [
        {...document, contentFetchedAt: Not(IsNull())},
        {...document, revisionType: In(ABOLITION_TYPES)},
      ],
      order: {promulgationDate: 'DESC'},
    })
    const [newest] = known
    LawNotFoundError.assert(newest)
    const knownSerialNos = new Set(known.map(({serialNo}) => serialNo))
    const {latest, names} = await this.findLatest(newest.name, ordinanceId)
    if (latest.every(({serialNo}) => knownSerialNos.has(serialNo))) {
      return known.map(() => null)
    }

    const all: OrdinanceVersion[] = []
    for (const name of names) {
      all.push(
        ...(await this.ordinanceService.findVersions(
          name,
          ordinanceId,
          '전체버전',
        )),
      )
    }
    const versions = selectOrdinanceVersions({
      latest,
      all,
      knownSerialNos,
      promulgatedAfter: newest.promulgationDate,
      today: seoulToday(),
    })
    await this.documentService.saveVersions(versions)
    return this.saveContents(await this.findOrdinances(versions))
  }

  // 최신공포본 목록에 없는 조례의 폐지 행. 시행 전인 폐지는 최신공포본에 나오지만, 폐지일이 지나면 전체버전에만 나온다.
  // 마지막 버전이 폐지가 아니면 다른 이유로 빠진 것이라 null
  private async findAbolition(
    name: string,
    ordinanceId: string,
  ): Promise<OrdinanceVersion | null> {
    return findAbolished(
      await this.ordinanceService.findVersions(name, ordinanceId, '전체버전'),
    )
  }

  // 조례명으로 최신 버전을 찾는다. 목록에 없으면 폐지됐는지 먼저 본다. 이름이 바뀌어 나오지 않으면 자치법규ID로 본문을 받아 새 이름으로 다시 찾는다
  private async findLatest(name: string, ordinanceId: string) {
    const latest = await this.ordinanceService.findVersions(
      name,
      ordinanceId,
      '최신공포본',
    )
    if (latest.length > 0) return {latest, names: [name]}
    const abolition = await this.findAbolition(name, ordinanceId)
    if (abolition) return {latest: [abolition], names: [name]}
    const {자치법규기본정보: info} =
      await this.ordinanceService.getLatestBody(ordinanceId)
    const renamed = await this.ordinanceService.findVersions(
      info.자치법규명,
      ordinanceId,
      '최신공포본',
    )
    // 폐지 행도 없이 목록에서 빠졌다. "변경 없음"으로 넘기지 않는다
    LawNotFoundError.assert(renamed.length > 0)
    return {latest: renamed, names: uniq([name, info.자치법규명])}
  }

  /** 규칙이 가리키는 버전과 그 뒤에 공포된 버전, 오늘 시행 중인 버전을 저장한다. */
  async syncOrdinance(serialNo: string): Promise<(SavedVersion | null)[]> {
    const known = await this.documents.findOneBy({kind: '자치법규', serialNo})
    // 규칙에는 일련번호만 있으므로 그 본문의 기본정보에서 자치법규ID를 얻는다
    const content = known?.contentFetchedAt
      ? null
      : await this.ordinanceService.getContent(serialNo)
    const info = content?.body.자치법규기본정보
    const ordinanceId = info?.자치법규ID ?? known?.sourceId
    const name = info?.자치법규명 ?? known?.name
    LawNotFoundError.assert(ordinanceId && name)

    const listed = await this.ordinanceService.findVersions(
      name,
      ordinanceId,
      '최신공포본',
    )
    const abolition =
      listed.length > 0 ? null : await this.findAbolition(name, ordinanceId)
    const latest = abolition ? [abolition] : listed
    LawNotFoundError.assert(latest.length > 0)
    const today = seoulToday()
    // 규칙이 가리키는 버전이 최신본이고 이미 시행됐으면 다른 버전을 찾을 필요가 없다
    const isLatestInForce = latest.some(
      (version) =>
        version.serialNo === serialNo && version.effectiveDate <= today,
    )
    const all = isLatestInForce
      ? latest
      : await this.ordinanceService.findVersions(name, ordinanceId, '전체버전')
    const linked = [...latest, ...all].find(
      (version) => version.serialNo === serialNo,
    )
    LawNotFoundError.assert(linked)
    const versions = selectOrdinanceVersions({
      latest,
      all,
      knownSerialNos: new Set([serialNo]),
      promulgatedAfter: linked.promulgationDate,
      today,
    })
    await this.documentService.saveVersions(versions)

    const results: (SavedVersion | null)[] = []
    for (const version of await this.findOrdinances(versions)) {
      // 자치법규ID를 얻으려고 받은 본문은 다시 받지 않는다
      results.push(
        content && version.serialNo === serialNo && !needsNoContent(version)
          ? await this.documentService.saveContent(
              version,
              toOrdinanceContents(content),
            )
          : await this.saveContent(version),
      )
    }
    return results
  }

  // 중간에 실패해도 다음 확인에서 이어 받을 수 있게 먼저 공포된 버전부터 준다
  private findOrdinances(
    versions: readonly OrdinanceVersion[],
  ): Promise<LegalDocument[]> {
    return this.documents.find({
      where: {
        kind: '자치법규',
        serialNo: In(versions.map(({serialNo}) => serialNo)),
      },
      order: {promulgationDate: 'ASC'},
    })
  }

  // 본문이 없는 버전만 하나씩 받아 저장한다
  private async saveContents(
    versions: readonly LegalDocument[],
  ): Promise<(SavedVersion | null)[]> {
    const results: (SavedVersion | null)[] = []
    for (const version of versions) {
      results.push(await this.saveContent(version))
    }
    return results
  }

  /** 이미 본문을 저장한 버전의 본문을 다시 받아 빠진 값을 채운다. */
  async fillContent(document: LegalDocument): Promise<FillResult> {
    return this.documentService.fillContent(
      document,
      await this.fetchContents(document),
    )
  }

  private async saveContent(
    document: LegalDocument,
  ): Promise<SavedVersion | null> {
    if (needsNoContent(document)) return null
    return this.documentService.saveContent(
      document,
      await this.fetchContents(document),
    )
  }

  private async fetchContents(
    document: LegalDocument,
  ): Promise<DocumentContents> {
    const {kind, serialNo, effectiveDate} = document
    if (kind === '법령') {
      const {body, ...content} = await this.lawService.getContent(
        serialNo,
        toDateParam(effectiveDate),
      )
      return {...content, ...toLawProvisions(body)}
    }
    return toOrdinanceContents(await this.ordinanceService.getContent(serialNo))
  }
}
