import {ABOLITION_TYPES, isAbolished} from '@/common/constants/revision-types'
import {Law} from '@/law/entities/laws.entity'
import {LawService} from '@/law/law.service'
import {toLawBody} from '@/law/utils/law-document'
import {LegalProvision} from '@/legal-provision/entities/legal-provision.entity'
import {toContentHash} from '@/legal-provision/utils/content-hash'
import {LEGAL_PROVISION_LAWS} from '@/legal-provision/utils/legal-provision-laws'
import {
  type Provision,
  type ProvisionKind,
  type ProvisionSplit,
  toLawProvisions,
  toOrdinanceProvisions,
} from '@/legal-provision/utils/provisions'
import {Ordinance} from '@/ordinance/entities/ordinance.entity'
import {OrdinanceService} from '@/ordinance/ordinance.service'
import type {OrdinanceVersion} from '@/ordinance/utils/ordinance'
import {LawNotFoundError} from '@/common/errors/law.error'
import {Injectable, Logger} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {chunk, maxBy, uniq, uniqBy} from 'lodash'
import {In, IsNull, MoreThan, Not, Repository} from 'typeorm'

/** 본문을 저장한 버전 하나. */
export interface SavedVersion {
  name: string
  effectiveDate: string
  provisionCount: number
  /** 경로가 겹쳐 나누지 못하고 한 행으로 둔 조·별표 */
  unsplitPaths: string[]
}

/** 저장하지 못한 법령·조례. 오류는 이름만 남긴다. 원본 예외에는 인증키가 든 URL이 있을 수 있다. */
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

type VersionColumn = 'lawVersionId' | 'ordinanceVersionId'

// 상위 행의 id가 있어야 아래 행을 넣을 수 있으므로 이 순서로 넣는다
const INSERT_ORDER: ProvisionKind[][] = [['조', '별표'], ['항'], ['호'], ['목']]

// PostgreSQL은 쿼리 하나에 파라미터를 65,535개까지만 받는다
const INSERT_CHUNK_SIZE = 1000

const REHASH_CHUNK_SIZE = 5000

const toReason = (error: unknown): string =>
  error instanceof Error ? error.name : '알 수 없는 오류'

// 본문을 받지 않아도 되는 버전. 폐지 행의 본문은 폐지 전 조문이라 저장하지 않는다
const needsNoContent = (version: Law | Ordinance): boolean =>
  version.contentFetchedAt !== null || isAbolished(version.revisionType)

const toDateParam = (date: string): string => date.replaceAll('-', '')

@Injectable()
export class LegalProvisionService {
  private readonly logger = new Logger(LegalProvisionService.name)

  constructor(
    private readonly lawService: LawService,
    private readonly ordinanceService: OrdinanceService,
    @InjectRepository(Law)
    private readonly laws: Repository<Law>,
    @InjectRepository(Ordinance)
    private readonly ordinances: Repository<Ordinance>,
  ) {}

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
        const reason = toReason(error)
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
   * 저장된 조문의 contentHash를 지금의 계산 방법으로 다시 계산해 다른 것만 고친다. 글은 바꾸지 않는다.
   * 계산 방법을 고친 뒤 실행하지 않으면 옛 방법과 새 방법의 해시가 섞여 그대로인 조문이 바뀐 것으로 보인다.
   */
  async rehash(): Promise<{checkedCount: number; changedCount: number}> {
    const {manager} = this.laws
    return manager.transaction(async (transaction) => {
      const provisions = transaction.getRepository(LegalProvision)
      let [checkedCount, changedCount, lastId] = [0, 0, '0']
      for (;;) {
        const rows = await provisions.find({
          select: {id: true, text: true, contentHash: true},
          where: {id: MoreThan(lastId)},
          order: {id: 'ASC'},
          take: REHASH_CHUNK_SIZE,
        })
        if (rows.length === 0) return {checkedCount, changedCount}
        const changed = rows
          .map(({id, text, contentHash}) => ({
            id,
            contentHash,
            next: toContentHash(text),
          }))
          .filter(({contentHash, next}) => contentHash !== next)
        if (changed.length > 0) {
          await transaction.query(
            `UPDATE "legal_provision" AS provision
             SET "contentHash" = item."contentHash"
             FROM unnest($1::bigint[], $2::text[]) AS item("id", "contentHash")
             WHERE provision."id" = item."id"`,
            [changed.map(({id}) => id), changed.map(({next}) => next)],
          )
        }
        checkedCount += rows.length
        changedCount += changed.length
        lastId = rows.at(-1)!.id
      }
    })
  }

  /** 법령의 현행과 시행예정 버전을 모두 저장한다. 이미 있던 버전과 폐지는 null로 알린다. */
  async syncLaw(lawName: string): Promise<(SavedVersion | null)[]> {
    const [{savedCount}] = await this.lawService.syncLaws([lawName])
    // 폐지되면 현행·시행예정 목록에서 빠지고 연혁에 폐지로 남는다
    LawNotFoundError.assert(
      savedCount > 0 || (await this.lawService.syncAbolition(lawName)),
    )
    const versions = await this.laws.find({
      where: [
        {name: lawName, status: In(['현행', '시행예정'])},
        {name: lawName, revisionType: In(ABOLITION_TYPES)},
      ],
      order: {effectiveDate: 'ASC'},
    })
    const results: (SavedVersion | null)[] = []
    for (const version of versions) {
      if (needsNoContent(version)) {
        results.push(null)
        continue
      }
      const {lawSerialNo, effectiveDate} = version
      const detail = await this.lawService.getDetail({
        lawSerialNo,
        effectiveDate: toDateParam(effectiveDate),
      })
      const split = toLawProvisions(toLawBody(detail))
      results.push(await this.saveProvisions('lawVersionId', version, split))
    }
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
    const known = await this.ordinances.find({
      where: [
        {ordinanceId, contentFetchedAt: Not(IsNull())},
        {ordinanceId, revisionType: In(ABOLITION_TYPES)},
      ],
      order: {promulgationDate: 'DESC'},
    })
    const [newest] = known
    LawNotFoundError.assert(newest)
    const knownSerialNos = new Set(
      known.map(({ordinanceSerialNo}) => ordinanceSerialNo),
    )
    const {latest, names} = await this.findLatest(newest.name, ordinanceId)
    if (
      latest.every(({ordinanceSerialNo}) =>
        knownSerialNos.has(ordinanceSerialNo),
      )
    ) {
      const latestSerialNos = new Set(
        latest.map(({ordinanceSerialNo}) => ordinanceSerialNo),
      )
      // 새 버전이 없어도 법제처의 최신공포본이 저장된 표시와 다르면 맞춘다
      const isMarked = known.every(
        ({ordinanceSerialNo, isLatestPromulgated}) =>
          isLatestPromulgated === latestSerialNos.has(ordinanceSerialNo),
      )
      if (!isMarked) await this.ordinanceService.saveVersions(latest)
      return known.map(() => null)
    }

    const old: Awaited<ReturnType<OrdinanceService['findVersions']>> = []
    for (const name of names) {
      old.push(
        ...(await this.ordinanceService.findVersions(
          name,
          ordinanceId,
          '전체버전',
        )),
      )
    }
    const entities = uniqBy(
      [
        ...latest,
        ...old.filter(
          ({ordinanceSerialNo, promulgationDate}) =>
            knownSerialNos.has(ordinanceSerialNo) ||
            promulgationDate > newest.promulgationDate,
        ),
      ],
      'ordinanceSerialNo',
    )
    await this.ordinanceService.saveVersions(latest, entities)
    // 중간에 실패해도 다음 확인에서 이어 받을 수 있게 먼저 공포된 버전부터 저장한다
    const versions = await this.ordinances.find({
      where: {
        ordinanceSerialNo: In(
          entities.map(({ordinanceSerialNo}) => ordinanceSerialNo),
        ),
      },
      order: {promulgationDate: 'ASC'},
    })
    const results: (SavedVersion | null)[] = []
    for (const version of versions) {
      results.push(
        needsNoContent(version)
          ? null
          : await this.saveProvisions(
              'ordinanceVersionId',
              version,
              toOrdinanceProvisions(
                await this.ordinanceService.getBody(version.ordinanceSerialNo),
              ),
            ),
      )
    }
    return results
  }

  // 최신공포본 목록에 없는 조례의 폐지 행. 시행 전인 폐지는 최신공포본에 나오지만, 폐지일이 지나면 전체버전에만 나온다.
  // 마지막 버전이 폐지가 아니면 다른 이유로 빠진 것이라 null
  private async findAbolition(
    name: string,
    ordinanceId: string,
  ): Promise<OrdinanceVersion | null> {
    const versions = await this.ordinanceService.findVersions(
      name,
      ordinanceId,
      '전체버전',
    )
    // 시행일을 모르는 옛 버전은 시행일자가 9999-12-31이라 공포일로 마지막 버전을 찾는다
    const latest = maxBy(
      versions,
      ({promulgationDate, effectiveDate}) =>
        `${promulgationDate}|${effectiveDate}`,
    )
    return latest && isAbolished(latest.revisionType) ? latest : null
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

  /** 규칙이 가리키는 버전과, 같은 자치법규ID의 최신 버전을 저장한다. */
  async syncOrdinance(serialNo: string): Promise<(SavedVersion | null)[]> {
    const known = await this.ordinances.findOneBy({ordinanceSerialNo: serialNo})
    // 규칙에는 일련번호만 있으므로 그 본문의 기본정보에서 자치법규ID를 얻는다
    const body = known?.contentFetchedAt
      ? null
      : await this.ordinanceService.getBody(serialNo)
    const info = body?.자치법규기본정보
    const ordinanceId = info?.자치법규ID ?? known?.ordinanceId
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
    const isLatest = latest.some(
      (version) => version.ordinanceSerialNo === serialNo,
    )
    const old = isLatest
      ? []
      : await this.ordinanceService
          .findVersions(name, ordinanceId, '전체버전')
          .then((versions) =>
            versions.filter(
              (version) => version.ordinanceSerialNo === serialNo,
            ),
          )
    LawNotFoundError.assert(isLatest || old.length > 0)
    await this.ordinanceService.saveVersions(latest, old)

    const versions = await this.ordinances.find({
      where: {
        ordinanceSerialNo: In(
          [...old, ...latest].map((version) => version.ordinanceSerialNo),
        ),
      },
      order: {effectiveDate: 'ASC'},
    })
    const results: (SavedVersion | null)[] = []
    for (const version of versions) {
      if (needsNoContent(version)) {
        results.push(null)
        continue
      }
      const content =
        body && version.ordinanceSerialNo === serialNo
          ? body
          : await this.ordinanceService.getBody(version.ordinanceSerialNo)
      results.push(
        await this.saveProvisions(
          'ordinanceVersionId',
          version,
          toOrdinanceProvisions(content),
        ),
      )
    }
    return results
  }

  // 버전 하나의 조문과 contentFetchedAt을 한 트랜잭션으로 저장한다. 그사이 다른 실행이 저장했으면 null
  private async saveProvisions(
    versionColumn: VersionColumn,
    version: Law | Ordinance,
    split: ProvisionSplit,
  ): Promise<SavedVersion | null> {
    const {id, name, effectiveDate} = version
    const {provisions, unsplitPaths} = split
    // 조문이 하나도 없는 응답을 '본문을 저장한 버전'으로 남기지 않는다
    LawNotFoundError.assert(provisions.length > 0)

    const isSaved = await this.laws.manager.transaction(async (manager) => {
      // 버전 행을 먼저 잡아, 동시에 실행돼도 한쪽만 저장하게 한다
      const notSaved = {id, contentFetchedAt: IsNull()}
      const fetched = {contentFetchedAt: new Date()}
      const {affected} =
        versionColumn === 'lawVersionId'
          ? await manager.update(Law, notSaved, fetched)
          : await manager.update(Ordinance, notSaved, fetched)
      if (!affected) return false
      const repository = manager.getRepository(LegalProvision)
      const idByPath = new Map<string, string>()
      const rows = provisions.map((provision, sortOrder) => ({
        ...provision,
        sortOrder,
      }))
      for (const kinds of INSERT_ORDER) {
        const level = rows.filter(({kind}) => kinds.includes(kind))
        for (const part of chunk(level, INSERT_CHUNK_SIZE)) {
          const {identifiers} = await repository.insert(
            part.map(
              ({parentPath, ...row}: Provision & {sortOrder: number}) => ({
                ...row,
                [versionColumn]: id,
                parentId:
                  parentPath === null ? null : idByPath.get(parentPath)!,
              }),
            ),
          )
          part.forEach(({path}, index) =>
            idByPath.set(path, String(identifiers[index]!.id)),
          )
        }
      }
      return true
    })
    if (!isSaved) return null

    if (unsplitPaths.length > 0) {
      const label =
        'localGovernmentName' in version
          ? `${version.localGovernmentName} ${name}`
          : name
      this.logger.warn(
        `${label}(${effectiveDate} 시행): 경로가 겹쳐 한 행으로 저장 - ${unsplitPaths.join(', ')}`,
      )
    }
    return {
      name,
      effectiveDate,
      provisionCount: provisions.length,
      unsplitPaths,
    }
  }
}
