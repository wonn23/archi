import type {ProvisionRevision} from '@archi/types'
import {ABOLITION_TYPES, isAbolished} from '@/common/constants/revision-types'
import {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import {LegalProvision} from '@/legal/document/entities/legal-provision.entity'
import {documentSourceUrl} from '@/legal/document/utils/document-source-url'
import {descendantsOf} from '@/legal/document/utils/descendants'
import {
  compareProvisions,
  latestEffectiveVersion,
} from '@/legal/document/utils/provision-revision'
import {Injectable} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {groupBy, uniq} from 'lodash'
import {In, IsNull, Not, Repository} from 'typeorm'

/** 조문과 연결되지 않은 규칙의 개정 정보 */
export const NOT_LINKED: ProvisionRevision = {
  result: '연결안됨',
  effectiveFrom: null,
  sourceUrl: null,
  changes: [],
}

/** 기준일에 폐지된 법령·조례의 개정 정보. 폐지 전 조문과 비교하지 않는다 */
const toAbolished = (
  effectiveFrom: string,
  sourceUrl: string,
): ProvisionRevision => ({
  result: '폐지됨',
  effectiveFrom,
  sourceUrl,
  changes: [],
})

/** 같은 법령·자치법규의 모든 버전이 공유하는 값 */
const documentKeyOf = ({kind, sourceId}: LegalDocument) => `${kind}|${sourceId}`

@Injectable()
export class ProvisionRevisionService {
  constructor(
    @InjectRepository(LegalProvision)
    private readonly provisions: Repository<LegalProvision>,
    @InjectRepository(LegalDocument)
    private readonly documents: Repository<LegalDocument>,
  ) {}

  /** 조문 id마다, 기준일에 시행 중인 버전에서 그 조문이 바뀌었는지 판단한다. 폐지됐으면 폐지됨이다. */
  async getRevisions(
    provisionIds: readonly string[],
    referenceDate: string,
  ): Promise<Map<string, ProvisionRevision>> {
    const ids = uniq(provisionIds)
    if (ids.length === 0) return new Map()

    const byId = await this.withAncestors(ids)
    const versions = await this.findVersions([...byId.values()])
    const versionById = new Map(versions.map((item) => [item.id, item]))
    const versionsByKey = groupBy(versions, documentKeyOf)
    const latestOf = ({documentId}: LegalProvision) =>
      latestEffectiveVersion(
        versionsByKey[documentKeyOf(versionById.get(documentId)!)]!,
        referenceDate,
      )

    const targets = ids.map((id) => {
      const chain = this.chainOf(id, byId)
      return {id, chain, version: latestOf(chain[0])}
    })
    const current = await this.findCurrent(
      uniq(targets.flatMap(({version}) => version?.id ?? [])),
      uniq(targets.flatMap(({chain}) => chain.map(({path}) => path))),
    )
    const currentOf = (chain: LegalProvision[], version: LegalDocument) =>
      current.get(version.id)?.get(chain[0]!.path)
    const childrenByParentId = await this.findDescendants([
      ...ids,
      ...targets.flatMap(({chain, version}) =>
        version ? (currentOf(chain, version)?.id ?? []) : [],
      ),
    ])
    return new Map(
      targets.map(({id, chain, version}) => {
        // 기준일이 저장된 모든 버전보다 앞서면 비교할 버전이 없다
        if (!version) return [id, NOT_LINKED]
        const {effectiveDate, revisionType} = version
        const sourceUrl = documentSourceUrl(version)
        if (isAbolished(revisionType)) {
          return [id, toAbolished(effectiveDate, sourceUrl)]
        }
        const own = currentOf(chain, version)
        return [
          id,
          {
            ...compareProvisions(chain, current.get(version.id) ?? new Map(), {
              linked: descendantsOf(id, childrenByParentId),
              current: own ? descendantsOf(own.id, childrenByParentId) : [],
            }),
            effectiveFrom: effectiveDate,
            sourceUrl,
          },
        ]
      }),
    )
  }

  /**
   * 자치법규일련번호마다, 그 조례가 기준일에 폐지됐으면 폐지 정보. 폐지되지 않은 조례는 넣지 않는다.
   * 조문과 연결되지 않은 규칙도 근거 조례가 폐지됐는지는 알 수 있어 따로 둔다.
   */
  async getAbolitions(
    ordinanceSerialNos: readonly string[],
    referenceDate: string,
  ): Promise<Map<string, ProvisionRevision>> {
    if (ordinanceSerialNos.length === 0) return new Map()
    const kind = '자치법규'
    const linked = await this.documents.findBy({
      kind,
      serialNo: In(uniq(ordinanceSerialNos)),
    })
    const versions = await this.documents.findBy({
      kind,
      sourceId: In(uniq(linked.map(({sourceId}) => sourceId))),
    })
    const bySourceId = groupBy(versions, 'sourceId')
    return new Map(
      linked.flatMap(({sourceId, serialNo}) => {
        const latest = latestEffectiveVersion(
          bySourceId[sourceId] ?? [],
          referenceDate,
        )
        if (!latest || !isAbolished(latest.revisionType)) return []
        const sourceUrl = documentSourceUrl(latest)
        const revision = toAbolished(latest.effectiveDate, sourceUrl)
        return [[serialNo, revision] as const]
      }),
    )
  }

  // 조문과 그 상위 행(항, 조)을 모두 읽는다
  private async withAncestors(
    ids: readonly string[],
  ): Promise<Map<string, LegalProvision>> {
    const byId = new Map<string, LegalProvision>()
    let pending = [...ids]
    while (pending.length > 0) {
      const rows = await this.provisions.findBy({id: In(pending)})
      for (const row of rows) byId.set(row.id, row)
      pending = uniq(rows.flatMap(({parentId}) => parentId ?? [])).filter(
        (id) => !byId.has(id),
      )
    }
    return byId
  }

  // 조문들의 하위 행(항, 호, 목)을 모두 읽어 상위 행의 id로 묶는다
  private async findDescendants(
    ids: readonly string[],
  ): Promise<Map<string, LegalProvision[]>> {
    const byParentId = new Map<string, LegalProvision[]>()
    let pending = uniq(ids)
    while (pending.length > 0) {
      const rows = await this.provisions.find({
        where: [{parentId: In(pending)}],
        order: {sortOrder: 'ASC'},
      })
      for (const [parentId, children] of Object.entries(
        groupBy(rows, 'parentId'),
      )) {
        byParentId.set(parentId, children)
      }
      pending = rows.map(({id}) => id)
    }
    return byParentId
  }

  private chainOf(
    id: string,
    byId: ReadonlyMap<string, LegalProvision>,
  ): [LegalProvision, ...LegalProvision[]] {
    const own = byId.get(id)!
    return own.parentId === null
      ? [own]
      : [own, ...this.chainOf(own.parentId, byId)]
  }

  // 조문이 속한 법령·조례의, 본문이 저장된 모든 버전과 폐지. 폐지는 본문을 저장하지 않는다
  private async findVersions(
    provisions: readonly LegalProvision[],
  ): Promise<LegalDocument[]> {
    const linked = await this.documents.findBy({
      id: In(uniq(provisions.map(({documentId}) => documentId))),
    })
    const contentFetchedAt = Not(IsNull())
    const revisionType = In(ABOLITION_TYPES)
    const where = Object.values(groupBy(linked, 'kind')).flatMap(
      (documents) => {
        const {kind} = documents[0]!
        const sourceId = In(uniq(documents.map((item) => item.sourceId)))
        return [
          {kind, sourceId, contentFetchedAt},
          {kind, sourceId, revisionType},
        ]
      },
    )
    // 조건이 비면 모든 행을 읽으므로 조회하지 않는다
    return where.length > 0 ? this.documents.find({where}) : []
  }

  // 시행 중인 버전들에서 path가 같은 조문을 버전별로 모은다
  private async findCurrent(
    documentIds: string[],
    paths: string[],
  ): Promise<Map<string, Map<string, LegalProvision>>> {
    const rows = await this.provisions.find({
      where: [{documentId: In(documentIds), path: In(paths)}],
    })
    const byVersion = new Map<string, Map<string, LegalProvision>>()
    for (const row of rows) {
      const {documentId} = row
      const byPath =
        byVersion.get(documentId) ?? new Map<string, LegalProvision>()
      byVersion.set(documentId, byPath.set(row.path, row))
    }
    return byVersion
  }
}
