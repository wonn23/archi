import {LawNotFoundError} from '@/common/errors/law.error'
import {seoulToday} from '@/common/utils/seoul-today'
import {
  LegalDocument,
  type LegalDocumentKind,
} from '@/legal/document/entities/legal-document.entity'
import {LegalProvision} from '@/legal/document/entities/legal-provision.entity'
import {LegalSource} from '@/legal/document/entities/legal-source.entity'
import {toContentHash} from '@/legal/document/utils/content-hash'
import {
  isDeletedProvision,
  isUnclearDeletion,
} from '@/legal/document/utils/deleted-provision'
import {toEnforcementStatuses} from '@/legal/document/utils/enforcement-status'
import {
  COMPARED_KINDS,
  type Provision,
  type ProvisionKind,
  type ProvisionSplit,
} from '@/legal/document/utils/provision'
import {Injectable, Logger} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {chunk, groupBy, uniq, uniqBy} from 'lodash'
import {
  type EntityManager,
  type FindOptionsWhere,
  In,
  IsNull,
  MoreThan,
  Not,
  type QueryDeepPartialEntity,
  Repository,
} from 'typeorm'

/** 목록 조회로 얻는 버전 정보. 본문은 따로 받아 saveContent로 저장한다 */
export type DocumentVersion = Pick<
  LegalDocument,
  | 'sourceId'
  | 'serialNo'
  | 'name'
  | 'documentType'
  | 'promulgationDate'
  | 'promulgationNo'
  | 'effectiveDate'
  | 'revisionType'
  | 'sourceUrl'
> &
  Partial<Omit<LegalDocument, 'lawStatus'>> & {kind: LegalDocumentKind}

/** 버전 하나의 본문 */
export type DocumentContents = ProvisionSplit & {
  rawResponse: Record<string, unknown>
}

/** 본문을 저장한 버전 하나. */
export interface SavedVersion {
  name: string
  effectiveDate: string
  provisionCount: number
  /** 경로가 겹쳐 나누지 못하고 한 행으로 둔 조·별표 */
  unsplitPaths: string[]
}

/** 이미 저장한 버전에 빠진 값을 채운 결과 */
export interface FillResult {
  addedCount: number
  /** 저장된 조문과 다시 받은 조문이 다른 path. 하나라도 있으면 아무것도 고치지 않는다 */
  mismatchedPaths: string[]
}

type ProvisionRow = Provision & {sortOrder: number}

// 상위 행의 id가 있어야 아래 행을 넣을 수 있으므로 이 순서로 넣는다
const INSERT_ORDER: ProvisionKind[][] = [
  ['장', '조', '별표', '서식', '부칙'],
  ['절', '항'],
  ['호'],
  ['목'],
]

// PostgreSQL은 쿼리 하나에 파라미터를 65,535개까지만 받는다
const INSERT_CHUNK_SIZE = 1000

const REHASH_CHUNK_SIZE = 5000

/** 조문 위치에서 조 번호와 가지번호를 읽는다. 조문이 아니면 둘 다 null */
const toArticleNumbers = (path: string) => {
  const [, article, branch] = /^제(\d+)조(?:의(\d+))?/.exec(path) ?? []
  return {
    articleNo: article ? Number(article) : null,
    branchNo: branch ? Number(branch) : null,
  }
}

const toRows = (provisions: readonly Provision[]): ProvisionRow[] =>
  provisions.map((provision, sortOrder) => ({...provision, sortOrder}))

@Injectable()
export class LegalDocumentService {
  private readonly logger = new Logger(LegalDocumentService.name)

  constructor(
    @InjectRepository(LegalDocument)
    private readonly documents: Repository<LegalDocument>,
  ) {}

  /** 버전들을 저장한다. 같은 버전이 이미 있으면 갱신하고, 새 버전은 새 행으로 넣는다. 같은 법령·자치법규의 모든 버전의 시행 상태도 고친다. */
  async saveVersions(versions: readonly DocumentVersion[]): Promise<void> {
    // PostgreSQL은 한 번의 upsert에 같은 키가 두 번 들어 있으면 실패하므로 중복을 뺀다
    const {법령: laws = [], 자치법규: ordinances = []} = groupBy(
      versions,
      'kind',
    )
    const unique = [
      uniqBy(
        laws,
        ({serialNo, effectiveDate}) => `${serialNo}|${effectiveDate}`,
      ),
      uniqBy(ordinances, 'serialNo'),
    ]
    await this.documents.manager.transaction(async (manager) => {
      const documents = manager.getRepository(LegalDocument)
      // 자치법규는 일련번호마다 한 행이다. 법제처가 시행일을 고쳤으면 새 행을 넣지 않고 있던 행의 시행일을 고친다
      for (const {kind, serialNo, effectiveDate} of unique[1]!) {
        await documents.update(
          {kind, serialNo, effectiveDate: Not(effectiveDate)},
          {effectiveDate},
        )
      }
      for (const items of unique) {
        if (items.length === 0) continue
        await this.addSources(manager, items)
        await documents.upsert(
          // 상태는 다른 버전까지 봐야 정해지므로, 넣은 뒤 같은 트랜잭션에서 계산한 값으로 고친다
          items.map((item) => ({
            ...item,
            lawStatus: '시행예정',
          })) as QueryDeepPartialEntity<LegalDocument>[],
          ['kind', 'serialNo', 'effectiveDate'],
        )
        await this.updateStatuses(manager, {
          kind: items[0]!.kind,
          sourceId: In(uniq(items.map(({sourceId}) => sourceId))),
        })
      }
    })
  }

  /** 저장된 모든 버전의 시행 상태를 오늘(한국 날짜) 기준으로 다시 계산해 달라진 것만 고친다. 고친 수를 돌려준다. */
  async refreshStatuses(): Promise<number> {
    return this.documents.manager.transaction((manager) =>
      this.updateStatuses(manager),
    )
  }

  // 버전 행이 가리킬 법을 먼저 넣는다. 이미 있으면 그대로 둔다
  private async addSources(
    manager: EntityManager,
    versions: readonly DocumentVersion[],
  ): Promise<void> {
    await manager
      .createQueryBuilder()
      .insert()
      .into(LegalSource)
      .values(
        uniqBy(versions, 'sourceId').map(
          ({kind, sourceId, name, localGovernment = null}) => ({
            kind,
            sourceId,
            name,
            localGovernment,
          }),
        ),
      )
      .orIgnore()
      .execute()
  }

  private async updateStatuses(
    manager: EntityManager,
    where: FindOptionsWhere<LegalDocument> = {},
  ): Promise<number> {
    const documents = manager.getRepository(LegalDocument)
    const today = seoulToday()
    const versions = await documents.find({
      select: {
        id: true,
        kind: true,
        sourceId: true,
        name: true,
        localGovernment: true,
        effectiveDate: true,
        promulgationDate: true,
        revisionType: true,
        lawStatus: true,
      },
      where,
      order: {id: 'ASC'},
    })
    const names: Pick<
      LegalSource,
      'kind' | 'sourceId' | 'name' | 'localGovernment'
    >[] = []
    const changed = Object.values(
      groupBy(versions, ({kind, sourceId}) => `${kind}|${sourceId}`),
    ).flatMap((group) => {
      const statuses = toEnforcementStatuses(group, today)
      const current = group.find((_, index) => statuses[index] === '시행중')
      if (current) names.push(current)
      return group.flatMap(({id, lawStatus}, index) => {
        const next = statuses[index]!
        return lawStatus === next ? [] : [{id, lawStatus: next}]
      })
    })
    for (const items of Object.values(groupBy(changed, 'lawStatus'))) {
      const {lawStatus} = items[0]!
      await documents.update({id: In(items.map(({id}) => id))}, {lawStatus})
    }
    await this.updateSourceNames(manager, names)
    return changed.length
  }

  // 법의 이름과 지자체명을 시행 중인 버전에 맞춘다. 이름이 바뀐 법을 옛 이름으로 보여 주지 않기 위함이다
  private async updateSourceNames(
    manager: EntityManager,
    names: readonly Pick<
      LegalSource,
      'kind' | 'sourceId' | 'name' | 'localGovernment'
    >[],
  ): Promise<void> {
    if (names.length === 0) return
    await manager.query(
      `UPDATE "legal_source" AS source
       SET "name" = item."name", "localGovernment" = item."localGovernment"
       FROM unnest($1::text[], $2::text[], $3::text[], $4::text[])
         AS item("kind", "sourceId", "name", "localGovernment")
       WHERE source."kind" = item."kind" AND source."sourceId" = item."sourceId"
         AND (source."name", source."localGovernment")
           IS DISTINCT FROM (item."name", item."localGovernment")`,
      [
        names.map(({kind}) => kind),
        names.map(({sourceId}) => sourceId),
        names.map(({name}) => name),
        names.map(({localGovernment}) => localGovernment),
      ],
    )
  }

  /** 버전 하나의 조문과 본문 정보를 한 트랜잭션으로 저장한다. 그사이 다른 실행이 저장했으면 null */
  async saveContent(
    document: LegalDocument,
    contents: DocumentContents,
  ): Promise<SavedVersion | null> {
    const {id, name, effectiveDate, localGovernment} = document
    const {provisions, unsplitPaths} = contents
    // 조문이 하나도 없는 응답을 '본문을 저장한 버전'으로 남기지 않는다
    LawNotFoundError.assert(
      provisions.some(({kind}) => COMPARED_KINDS.includes(kind)),
    )

    const isSaved = await this.documents.manager.transaction(
      async (manager) => {
        // 버전 행을 먼저 잡아, 동시에 실행돼도 한쪽만 저장하게 한다
        const {affected} = await manager.update(
          LegalDocument,
          {id, contentFetchedAt: IsNull()},
          {contentFetchedAt: new Date(), ...this.contentColumns(contents)},
        )
        if (!affected) return false
        await this.insertProvisions(manager, id, toRows(provisions))
        return true
      },
    )
    if (!isSaved) return null

    const label = `${localGovernment ? `${localGovernment} ` : ''}${name}(${effectiveDate} 시행)`
    if (unsplitPaths.length > 0) {
      this.logger.warn(
        `${label}: 경로가 겹쳐 한 행으로 저장 - ${unsplitPaths.join(', ')}`,
      )
    }
    const unclearPaths = provisions
      .filter(isUnclearDeletion)
      .map(({path}) => path)
    if (unclearPaths.length > 0) {
      this.logger.warn(
        `${label}: 삭제된 조문인지 확인 필요 - ${unclearPaths.join(', ')}`,
      )
    }
    return {
      name,
      effectiveDate,
      provisionCount: provisions.length,
      unsplitPaths,
    }
  }

  /**
   * 이미 조문을 저장한 버전에 나중에 생긴 값(장·절·서식·부칙, 원문 순서, 원본 응답)을 채운다.
   * 있던 조문의 id, path, 글, contentHash는 바꾸지 않는다. 다시 받은 조문이 저장된 것과 다르면 고치지 않고 알린다.
   */
  async fillContent(
    document: Pick<LegalDocument, 'id'>,
    contents: DocumentContents,
  ): Promise<FillResult> {
    const {id: documentId} = document
    const rows = toRows(contents.provisions)
    return this.documents.manager.transaction(async (manager) => {
      const stored = await manager.getRepository(LegalProvision).find({
        select: {id: true, path: true, kind: true, contentHash: true},
        where: {documentId},
      })
      const storedByPath = new Map(stored.map((row) => [row.path, row]))
      const rowByPath = new Map(rows.map((row) => [row.path, row]))
      const mismatchedPaths = [
        ...stored
          .filter(({path, kind, contentHash}) => {
            const row = rowByPath.get(path)
            return row?.kind !== kind || row.contentHash !== contentHash
          })
          .map(({path}) => path),
        // 별표는 예전에 빠뜨린 것이 있어 새로 넣는다. 조문이 늘었으면 법제처가 본문을 고친 것이다
        ...rows
          .filter(
            ({path, kind}) =>
              COMPARED_KINDS.includes(kind) &&
              kind !== '별표' &&
              !storedByPath.has(path),
          )
          .map(({path}) => path),
      ]
      if (mismatchedPaths.length > 0) return {addedCount: 0, mismatchedPaths}

      // 빠졌던 행이 사이에 들어가면 있던 조문의 순서도 바뀐다
      await this.updateSortOrders(
        manager,
        stored.map(({id, path}) => {
          const {sortOrder} = rowByPath.get(path)!
          return {id, sortOrder}
        }),
      )
      const added = rows.filter(({path}) => !storedByPath.has(path))
      await this.insertProvisions(
        manager,
        documentId,
        added,
        new Map(stored.map(({id, path}) => [path, id])),
      )
      await manager.update(
        LegalDocument,
        {id: documentId},
        this.contentColumns(contents),
      )
      return {addedCount: added.length, mismatchedPaths}
    })
  }

  /**
   * 저장된 조문의 contentHash와 isDeleted를 지금의 계산 방법으로 다시 계산해 다른 것만 고친다. 글은 바꾸지 않는다.
   * 계산 방법을 고친 뒤 실행하지 않으면 옛 방법과 새 방법의 해시가 섞여 그대로인 조문이 바뀐 것으로 보인다.
   */
  async rehash(): Promise<{checkedCount: number; changedCount: number}> {
    const {manager} = this.documents
    return manager.transaction(async (transaction) => {
      const provisions = transaction.getRepository(LegalProvision)
      let [checkedCount, changedCount, lastId] = [0, 0, '0']
      for (;;) {
        const rows = await provisions.find({
          select: {
            id: true,
            kind: true,
            path: true,
            title: true,
            text: true,
            contentHash: true,
            isDeleted: true,
          },
          where: {id: MoreThan(lastId)},
          order: {id: 'ASC'},
          take: REHASH_CHUNK_SIZE,
        })
        if (rows.length === 0) return {checkedCount, changedCount}
        const changed = rows
          .map((row) => ({
            row,
            contentHash: toContentHash(row.text),
            isDeleted: isDeletedProvision(row),
          }))
          .filter(
            ({row, contentHash, isDeleted}) =>
              row.contentHash !== contentHash || row.isDeleted !== isDeleted,
          )
        if (changed.length > 0) {
          await transaction.query(
            `UPDATE "legal_provision" AS provision
             SET "contentHash" = item."contentHash", "isDeleted" = item."isDeleted"
             FROM unnest($1::bigint[], $2::text[], $3::boolean[])
               AS item("id", "contentHash", "isDeleted")
             WHERE provision."id" = item."id"`,
            [
              changed.map(({row}) => row.id),
              changed.map(({contentHash}) => contentHash),
              changed.map(({isDeleted}) => isDeleted),
            ],
          )
        }
        checkedCount += rows.length
        changedCount += changed.length
        lastId = rows.at(-1)!.id
      }
    })
  }

  private contentColumns(contents: DocumentContents) {
    const {rawResponse} = contents
    return {rawResponse} as QueryDeepPartialEntity<LegalDocument>
  }

  // idByPath에는 이미 저장된 상위 행의 id를 넣어 둔다
  private async insertProvisions(
    manager: EntityManager,
    documentId: string,
    rows: readonly ProvisionRow[],
    idByPath = new Map<string, string>(),
  ): Promise<void> {
    const repository = manager.getRepository(LegalProvision)
    for (const kinds of INSERT_ORDER) {
      const level = rows.filter(({kind}) => kinds.includes(kind))
      for (const part of chunk(level, INSERT_CHUNK_SIZE)) {
        const {identifiers} = await repository.insert(
          part.map(({parentPath, ...row}) => ({
            ...row,
            ...toArticleNumbers(row.path),
            documentId,
            parentId: parentPath === null ? null : idByPath.get(parentPath)!,
          })),
        )
        part.forEach(({path}, index) =>
          idByPath.set(path, String(identifiers[index]!.id)),
        )
      }
    }
  }

  // 한 버전에 천 행이 넘기도 해 쿼리 하나로 고친다
  private async updateSortOrders(
    manager: EntityManager,
    rows: readonly {id: string; sortOrder: number}[],
  ): Promise<void> {
    await manager.query(
      `UPDATE "legal_provision" AS provision
       SET "sortOrder" = item."sortOrder"
       FROM unnest($1::bigint[], $2::int[]) AS item("id", "sortOrder")
       WHERE provision."id" = item."id"`,
      [rows.map(({id}) => id), rows.map(({sortOrder}) => sortOrder)],
    )
  }
}
