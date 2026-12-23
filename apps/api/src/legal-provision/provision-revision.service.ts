import type {ProvisionRevision} from '@archi/types'
import {ABOLITION_TYPES, isAbolished} from '@/common/constants/revision-types'
import {lawSourceUrl, ordinanceSourceUrl} from '@/common/utils/law-source-url'
import {Law} from '@/law/entities/laws.entity'
import {LegalProvision} from '@/legal-provision/entities/legal-provision.entity'
import {descendantsOf} from '@/legal-provision/utils/descendants'
import {
  compareProvisions,
  latestEffectiveVersion,
  type ProvisionVersion,
} from '@/legal-provision/utils/provision-revision'
import {Ordinance} from '@/ordinance/entities/ordinance.entity'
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

/** 규칙이 가리키는 조문이 속한 법령·조례의 버전 하나. 법령과 조례는 표가 달라 한 모양으로 맞춘다. */
interface DocumentVersion extends ProvisionVersion {
  id: string
  /** 같은 법령·조례의 모든 버전이 공유하는 값 */
  documentKey: string
  sourceUrl: string
}

const lawVersionKey = (id: string) => `법령|${id}`
const ordinanceVersionKey = (id: string) => `조례|${id}`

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

const versionKeyOf = ({lawVersionId, ordinanceVersionId}: LegalProvision) =>
  lawVersionId === null
    ? ordinanceVersionKey(ordinanceVersionId!)
    : lawVersionKey(lawVersionId)

@Injectable()
export class ProvisionRevisionService {
  constructor(
    @InjectRepository(LegalProvision)
    private readonly provisions: Repository<LegalProvision>,
    @InjectRepository(Law)
    private readonly laws: Repository<Law>,
    @InjectRepository(Ordinance)
    private readonly ordinances: Repository<Ordinance>,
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
    const latestOf = (provision: LegalProvision) => {
      const {documentKey} = versionById.get(versionKeyOf(provision))!
      return latestEffectiveVersion(
        versions.filter((version) => version.documentKey === documentKey),
        referenceDate,
      )
    }

    const targets = ids.map((id) => {
      const chain = this.chainOf(id, byId)
      return {id, chain, version: latestOf(chain[0])}
    })
    const current = await this.findCurrent(
      uniq(targets.flatMap(({version}) => version?.id ?? [])),
      uniq(targets.flatMap(({chain}) => chain.map(({path}) => path))),
    )
    const currentOf = (chain: LegalProvision[], version: DocumentVersion) =>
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
        const {effectiveDate, sourceUrl, revisionType} = version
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
    const linked = await this.ordinances.findBy({
      ordinanceSerialNo: In(uniq(ordinanceSerialNos)),
    })
    const versions = await this.ordinances.findBy({
      ordinanceId: In(uniq(linked.map(({ordinanceId}) => ordinanceId))),
    })
    const byOrdinanceId = groupBy(versions, 'ordinanceId')
    return new Map(
      linked.flatMap(({ordinanceId, ordinanceSerialNo}) => {
        const latest = latestEffectiveVersion(
          byOrdinanceId[ordinanceId] ?? [],
          referenceDate,
        )
        if (!latest || !isAbolished(latest.revisionType)) return []
        const sourceUrl = ordinanceSourceUrl(latest.ordinanceSerialNo)
        const revision = toAbolished(latest.effectiveDate, sourceUrl)
        return [[ordinanceSerialNo, revision] as const]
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
  ): Promise<DocumentVersion[]> {
    const lawVersionIds = uniq(
      provisions.flatMap(({lawVersionId}) => lawVersionId ?? []),
    )
    const ordinanceVersionIds = uniq(
      provisions.flatMap(({ordinanceVersionId}) => ordinanceVersionId ?? []),
    )
    const [linkedLaws, linkedOrdinances] = await Promise.all([
      this.laws.findBy({id: In(lawVersionIds)}),
      this.ordinances.findBy({id: In(ordinanceVersionIds)}),
    ])
    const lawId = In(uniq(linkedLaws.map((law) => law.lawId)))
    const ordinanceId = In(
      uniq(linkedOrdinances.map((ordinance) => ordinance.ordinanceId)),
    )
    const contentFetchedAt = Not(IsNull())
    const revisionType = In(ABOLITION_TYPES)
    const [laws, ordinances] = await Promise.all([
      this.laws.find({
        where: [
          {lawId, contentFetchedAt},
          {lawId, revisionType},
        ],
      }),
      this.ordinances.find({
        where: [
          {ordinanceId, contentFetchedAt},
          {ordinanceId, revisionType},
        ],
      }),
    ])
    return [
      ...laws.map((law) => ({
        id: lawVersionKey(law.id),
        documentKey: `법령|${law.lawId}`,
        effectiveDate: law.effectiveDate,
        promulgationDate: law.promulgationDate,
        revisionType: law.revisionType,
        sourceUrl: lawSourceUrl(
          law.lawSerialNo,
          law.effectiveDate.replaceAll('-', ''),
        ),
      })),
      ...ordinances.map((ordinance) => ({
        id: ordinanceVersionKey(ordinance.id),
        documentKey: `조례|${ordinance.ordinanceId}`,
        effectiveDate: ordinance.effectiveDate,
        promulgationDate: ordinance.promulgationDate,
        revisionType: ordinance.revisionType,
        sourceUrl: ordinanceSourceUrl(ordinance.ordinanceSerialNo),
      })),
    ]
  }

  // 시행 중인 버전들에서 path가 같은 조문을 버전별로 모은다
  private async findCurrent(
    versionKeys: readonly string[],
    paths: string[],
  ): Promise<Map<string, Map<string, LegalProvision>>> {
    const idsOf = (prefix: string) =>
      versionKeys
        .filter((key) => key.startsWith(prefix))
        .map((key) => key.slice(prefix.length))
    const rows = await this.provisions.find({
      where: [
        {lawVersionId: In(idsOf(lawVersionKey(''))), path: In(paths)},
        {
          ordinanceVersionId: In(idsOf(ordinanceVersionKey(''))),
          path: In(paths),
        },
      ],
    })
    const byVersion = new Map<string, Map<string, LegalProvision>>()
    for (const row of rows) {
      const key = versionKeyOf(row)
      const byPath = byVersion.get(key) ?? new Map<string, LegalProvision>()
      byVersion.set(key, byPath.set(row.path, row))
    }
    return byVersion
  }
}
