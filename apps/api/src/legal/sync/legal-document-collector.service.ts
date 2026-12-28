import {ABOLITION_TYPES, isAbolished} from '@/common/constants/revision-types'
import {LawNotFoundError, LawResponseError} from '@/common/errors/law.error'
import {waitCollectInterval} from '@/common/utils/collect-interval'
import {toErrorReason} from '@/common/utils/error-reason'
import {seoulToday} from '@/common/utils/seoul-today'
import {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import {
  type DocumentContents,
  type FillResult,
  LegalDocumentService,
  type SavedVersion,
} from '@/legal/document/legal-document.service'
import {LawApiClient} from '@/law-open-api/law-api.client'
import {OrdinanceApiClient} from '@/law-open-api/ordinance-api.client'
import {type LawVersion, toLawVersion} from '@/law-open-api/utils/law'
import type {OrdinanceVersion} from '@/law-open-api/utils/ordinance'
import {LAW_CONTENT_TARGETS} from '@/legal/sync/utils/law-content-targets'
import {
  toLawProvisions,
  toOrdinanceProvisions,
} from '@/legal/sync/utils/split-provisions'
import {
  findAbolished,
  findMovedLawVersions,
  selectOrdinanceVersions,
} from '@/legal/sync/utils/select-versions'
import {Injectable, Logger} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {uniq, uniqBy} from 'lodash'
import {In, IsNull, Not, Repository} from 'typeorm'
import type {SyncTarget} from './sync-target.service'

/** 저장하지 못한 법령·조례. 오류는 종류만 남긴다. 원본 예외에는 인증키가 든 URL이 있을 수 있다. */
export interface CollectFailure {
  target: string
  reason: string
}

export interface CollectResult {
  saved: SavedVersion[]
  /** 이미 본문이 있어 받지 않은 버전 수 */
  skippedCount: number
  failures: CollectFailure[]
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
  content: Awaited<ReturnType<OrdinanceApiClient['getContent']>>,
): DocumentContents => {
  const {body, ...rest} = content
  return {...rest, ...toOrdinanceProvisions(body)}
}

const INCOMPLETE_LIST = {reason: '목록이 끝까지 오지 않음'}

const UNRESOLVED_DATE = {reason: '시행일이 바뀐 옛 버전이 남음'}

@Injectable()
export class LegalDocumentCollectorService {
  private readonly logger = new Logger(LegalDocumentCollectorService.name)

  constructor(
    private readonly lawApiClient: LawApiClient,
    private readonly ordinanceApiClient: OrdinanceApiClient,
    private readonly documentService: LegalDocumentService,
    @InjectRepository(LegalDocument)
    private readonly documents: Repository<LegalDocument>,
  ) {}

  /** 대상 하나의 새 버전을 저장한다. 이미 있던 버전은 null로 알린다. */
  collectTarget(target: SyncTarget): Promise<(SavedVersion | null)[]> {
    const {kind, key} = target
    if (kind === '법령') return this.collectLaw(key)
    if (kind === '저장된조례') return this.collectNewOrdinanceVersions(key)
    return this.collectOrdinance(key)
  }

  // 법령의 시행예정·현행(nw=2,3) 목록을 저장한다. 본문은 받지 않는다
  private async saveLawVersions(lawName: string): Promise<{
    versions: LawVersion[]
    isComplete: boolean
    /** 시행일이 바뀐 옛 버전을 모두 정리했는지 */
    isResolved: boolean
  }> {
    const {items, isComplete} = await this.lawApiClient.searchAll(lawName)
    if (!isComplete) this.logger.warn(`${lawName} 목록을 끝까지 받지 못함`)
    // 페이지가 겹쳐 온 중복을 뺀다
    const versions = uniqBy(
      items.filter((item) => item.법령명한글 === lawName).map(toLawVersion),
      versionKey,
    )
    // 일부만 받은 목록으로는 시행일이 바뀌어 빠진 것인지 알 수 없다
    const isResolved = isComplete
      ? await this.moveLawVersions(lawName, versions)
      : true
    if (versions.length > 0) await this.documentService.saveVersions(versions)
    return {versions, isComplete, isResolved}
  }

  // 시행 전에 시행일이 바뀐 버전은 새 행을 넣지 않고 있던 행의 시행일을 고친다. 옛 행이 남으면 옛 시행일부터 시행 중으로 본다
  // 이름이 바뀔 법령은 새 이름의 버전도 법령ID가 같다. 목록을 이름으로 받았으므로 같은 이름의 행만 견준다
  private async moveLawVersions(
    lawName: string,
    versions: readonly LawVersion[],
  ): Promise<boolean> {
    if (versions.length === 0) return true
    const stored = await this.documents.find({
      where: {
        kind: '법령',
        name: lawName,
        sourceId: In(uniq(versions.map(({sourceId}) => sourceId))),
      },
    })
    const {moved, unresolved} = findMovedLawVersions(
      stored,
      versions,
      seoulToday(),
    )
    for (const {id, effectiveDate} of moved) {
      await this.documents.update({id}, {effectiveDate})
    }
    // 사람이 고쳐야 하므로 어느 행인지 남긴다
    for (const {id, serialNo, effectiveDate} of unresolved) {
      this.logger.warn(
        `시행일이 바뀐 옛 버전을 정리하지 못함(legal_document.id ${id}, 법령일련번호 ${serialNo}, 저장된 시행일 ${effectiveDate})`,
      )
    }
    return unresolved.length === 0
  }

  /**
   * 시행예정·현행에서 빠진 법령이 폐지됐는지 연혁에서 확인해, 폐지 버전이면 저장한다.
   * 연혁의 마지막 버전이 폐지가 아니면 다른 이유로 빠진 것이라 저장하지 않고 false를 돌려준다.
   */
  async collectAbolition(lawName: string): Promise<boolean> {
    const {items, isComplete} = await this.lawApiClient.searchAll(lawName, [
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

  /**
   * 대상 법령(현행·시행예정)과 조례의 본문을 조문으로 나눠 저장한다. 이미 저장한 버전은 다시 받지 않는다.
   * 법제처 서버에 부담을 주지 않도록 한 건씩 차례로 받고, 하나가 실패해도 나머지는 계속한다.
   * ordinanceSerialNos는 규칙이 근거로 쓰는 버전의 자치법규일련번호다.
   */
  async collectAll(
    ordinanceSerialNos: readonly string[],
  ): Promise<CollectResult> {
    const result: CollectResult = {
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
      await waitCollectInterval()
    }

    for (const lawName of LAW_CONTENT_TARGETS) {
      await collect(lawName, () => this.collectLaw(lawName))
    }
    for (const serialNo of uniq(ordinanceSerialNos)) {
      await collect(`자치법규일련번호 ${serialNo}`, () =>
        this.collectOrdinance(serialNo),
      )
    }
    return result
  }

  /**
   * 법령의 현행과 시행예정 버전을 모두 저장한다. 이미 있던 버전과 폐지는 null로 알린다.
   * 목록을 일부만 받았거나 시행일이 바뀐 옛 버전을 정리하지 못했으면, 받은 것은 저장하고 실패로 알린다.
   */
  async collectLaw(lawName: string): Promise<(SavedVersion | null)[]> {
    const {
      versions: listed,
      isComplete,
      isResolved,
    } = await this.saveLawVersions(lawName)
    LawResponseError.assert(
      isComplete || listed.length > 0,
      undefined,
      INCOMPLETE_LIST,
    )
    // 폐지되면 현행·시행예정 목록에서 빠지고 연혁에 폐지로 남는다
    LawNotFoundError.assert(
      listed.length > 0 || (await this.collectAbolition(lawName)),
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
    LawResponseError.assert(isResolved, undefined, UNRESOLVED_DATE)
    return results
  }

  /**
   * 이미 저장한 조례에 새 버전이 있으면 본문을 저장한다.
   * 법제처의 최신공포본은 하나뿐이라, 지난 확인 뒤 두 번 이상 개정됐으면 사이의 버전을 전체버전에서 찾는다.
   * 폐지됐으면 폐지 행만 저장하고 본문은 받지 않는다.
   */
  async collectNewOrdinanceVersions(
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
    // 이미 저장한 버전이라도 법제처가 시행일을 고쳤으면 다시 저장한다
    const knownKeys = new Set(known.map(versionKey))
    if (latest.every((version) => knownKeys.has(versionKey(version)))) {
      return known.map(() => null)
    }

    const all = await this.findAllVersions(names, ordinanceId)
    const versions = selectOrdinanceVersions({
      latest,
      all,
      knownSerialNos,
      promulgatedFrom: newest.promulgationDate,
      today: seoulToday(),
    })
    await this.documentService.saveVersions(versions)
    return this.saveContents(await this.findOrdinances(versions))
  }

  // 이름이 바뀐 조례는 옛 이름과 새 이름으로 모두 찾아야 전체버전이 나온다
  private async findAllVersions(
    names: readonly string[],
    ordinanceId: string,
  ): Promise<OrdinanceVersion[]> {
    const all: OrdinanceVersion[] = []
    for (const name of names) {
      all.push(
        ...(await this.ordinanceApiClient.findVersions(
          name,
          ordinanceId,
          '전체버전',
        )),
      )
    }
    return all
  }

  // 최신공포본 목록에 없는 조례의 폐지 행. 시행 전인 폐지는 최신공포본에 나오지만, 폐지일이 지나면 전체버전에만 나온다.
  // 마지막 버전이 폐지가 아니면 다른 이유로 빠진 것이라 null
  private async findAbolition(
    name: string,
    ordinanceId: string,
  ): Promise<OrdinanceVersion | null> {
    return findAbolished(
      await this.ordinanceApiClient.findVersions(name, ordinanceId, '전체버전'),
    )
  }

  // 조례명으로 최신 버전을 찾는다. 목록에 없으면 폐지됐는지 먼저 본다. 이름이 바뀌어 나오지 않으면 자치법규ID로 본문을 받아 새 이름으로 다시 찾는다
  private async findLatest(name: string, ordinanceId: string) {
    const latest = await this.ordinanceApiClient.findVersions(
      name,
      ordinanceId,
      '최신공포본',
    )
    if (latest.length > 0) return {latest, names: [name]}
    const abolition = await this.findAbolition(name, ordinanceId)
    if (abolition) return {latest: [abolition], names: [name]}
    const {자치법규기본정보: info} =
      await this.ordinanceApiClient.getLatestBody(ordinanceId)
    const renamed = await this.ordinanceApiClient.findVersions(
      info.자치법규명,
      ordinanceId,
      '최신공포본',
    )
    // 폐지 행도 없이 목록에서 빠졌다. "변경 없음"으로 넘기지 않는다
    LawNotFoundError.assert(renamed.length > 0)
    return {latest: renamed, names: uniq([name, info.자치법규명])}
  }

  /** 규칙이 가리키는 버전과 그날부터 공포된 버전, 오늘 시행 중인 버전을 저장한다. */
  async collectOrdinance(serialNo: string): Promise<(SavedVersion | null)[]> {
    const known = await this.documents.findOneBy({kind: '자치법규', serialNo})
    // 규칙에는 일련번호만 있으므로 그 본문의 기본정보에서 자치법규ID를 얻는다
    const content = known?.contentFetchedAt
      ? null
      : await this.ordinanceApiClient.getContent(serialNo)
    const info = content?.body.자치법규기본정보
    const ordinanceId = info?.자치법규ID ?? known?.sourceId
    const name = info?.자치법규명 ?? known?.name
    LawNotFoundError.assert(ordinanceId && name)

    const {latest, names} = await this.findLatest(name, ordinanceId)
    const today = seoulToday()
    // 규칙이 가리키는 버전이 최신본이고 이미 시행됐으면 다른 버전을 찾을 필요가 없다
    const isLatestInForce = latest.some(
      (version) =>
        version.serialNo === serialNo && version.effectiveDate <= today,
    )
    const all = isLatestInForce
      ? latest
      : await this.findAllVersions(names, ordinanceId)
    const linked = [...latest, ...all].find(
      (version) => version.serialNo === serialNo,
    )
    LawNotFoundError.assert(linked)
    const versions = selectOrdinanceVersions({
      latest,
      all,
      knownSerialNos: new Set([serialNo]),
      promulgatedFrom: linked.promulgationDate,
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
      const {body, ...content} = await this.lawApiClient.getContent(
        serialNo,
        toDateParam(effectiveDate),
      )
      return {...content, ...toLawProvisions(body)}
    }
    return toOrdinanceContents(
      await this.ordinanceApiClient.getContent(serialNo),
    )
  }
}
