import {seoulToday} from '@/common/utils/seoul-today'
import {EmbeddingService} from '@/embedding/embedding.service'
import {LawVersionProvision} from '@/law/entities/law-version-provision.entity'
import type {LawKind} from '@/law/entities/law.entity'
import {ProvisionChunk} from '@/law/entities/provision-chunk.entity'
import {findChunkChanges} from '@/law/utils/chunk-changes'
import type {ChunkDraft} from '@/law/utils/provision-chunks'
import {findProvisionReferences} from '@/law/utils/provision-reference'
import {regionCodesOf} from '@/rule/utils/region-codes'
import {Injectable} from '@nestjs/common'
import {InjectDataSource} from '@nestjs/typeorm'
import {chunk, uniq, uniqBy} from 'lodash'
import {type DataSource, In, type SelectQueryBuilder} from 'typeorm'
import {type CurrentLaw, LawQueryService} from './law-query.service'

export interface ChunkSaveResult {
  /** 저장돼 있는 조각 수 */
  totalCount: number
  /** 이번에 새로 임베딩한 조각 수 */
  embeddedCount: number
  /** 글이 바뀌거나 없어져 지운 조각 수 */
  removedCount: number
}

export interface ChunkSearchParams {
  question: string
  limit: number
  lawName?: string
  kind?: LawKind
  /** 대지의 지역코드나 PNU. 국가 법령과 이 지역을 관할하는 조례에서만 찾는다 */
  regionCode?: string
}

/** 조각을 찾은 방법. 질문에 적힌 조문 번호, 또는 질문과의 유사도 */
export type ChunkMatch = '번호' | '벡터'

export interface FoundChunk {
  matchedBy: ChunkMatch
  /** 질문과의 코사인 유사도. 1에 가까울수록 비슷하다. 번호로 찾은 조각은 점수와 관계없이 앞에 온다 */
  score: number
  lawName: string
  path: string
  title: string
  seq: number
  content: string
  sourceUrl: string
}

export interface ChunkStatus {
  lawName: string
  embeddingModel: string
  /** 조각이 있는 조문·별표·부칙 수 */
  provisionCount: number
  chunkCount: number
}

interface ChunkRow {
  id: string
  lawVersionId: string
  path: string
  title: string
  seq: number
  content: string
  distance: number
}

// Ollama에 한 번에 보내는 글의 수
const EMBED_BATCH_SIZE = 32
const INSERT_SIZE = 200

/** 법 조각과 벡터를 저장하고, 질문과 비슷한 조각을 찾는다. 글을 벡터로 바꾸는 일은 EmbeddingService가 한다. */
@Injectable()
export class LawChunkService {
  constructor(
    private readonly embeddingService: EmbeddingService,
    private readonly lawQueryService: LawQueryService,
    @InjectDataSource() private readonly db: DataSource,
  ) {}

  /**
   * 법 하나의 조각을 저장한다. 글과 모델이 같은 조각은 벡터를 다시 만들지 않으므로 여러 번 실행해도 된다.
   * 벡터를 모두 만든 뒤에 한 트랜잭션으로 저장해, 도중에 실패하면 앞서 저장한 조각이 그대로 남는다.
   * 이번에 조각이 하나도 없는 글(읽지 못한 별표 등)의 옛 조각은 건드리지 않는다.
   */
  async save(drafts: ChunkDraft[]): Promise<ChunkSaveResult> {
    const {model: embeddingModel} = this.embeddingService
    const saved = await this.db.getRepository(ProvisionChunk).find({
      select: {id: true, textId: true, seq: true, content: true},
      where: {
        textId: In(uniq(drafts.map(({textId}) => textId))),
        embeddingModel,
      },
    })
    const {added, removed} = findChunkChanges(saved, drafts)
    const vectors: number[][] = []
    for (const batch of chunk(added, EMBED_BATCH_SIZE)) {
      const texts = batch.map(({content}) => content)
      vectors.push(...(await this.embeddingService.embedTexts(texts)))
    }
    const rows = added.map(({textId, path, seq, content}, index) => ({
      textId,
      seq,
      content,
      sourcePath: path,
      embeddingModel,
      embedding: vectors[index]!,
    }))
    await this.db.transaction(async (manager) => {
      const removedIds = removed.map(({id}) => id)
      const hasRemoved = removedIds.length > 0
      if (hasRemoved) await manager.delete(ProvisionChunk, {id: In(removedIds)})
      for (const values of chunk(rows, INSERT_SIZE)) {
        await manager.insert(ProvisionChunk, values)
      }
    })
    return {
      totalCount: drafts.length,
      embeddedCount: added.length,
      removedCount: removed.length,
    }
  }

  /**
   * 질문과 비슷한 조각을 비슷한 순서로 찾는다. 질문에 "건축법 제61조"처럼 번호가 있으면 그 조문을 맨 앞에 둔다.
   * 오늘 시행 중인 법에서만 찾는다.
   */
  async search(params: ChunkSearchParams): Promise<FoundChunk[]> {
    const {question, limit, lawName, kind, regionCode} = params
    const [vector] = await this.embeddingService.embedTexts([question])
    const currentLaws = await this.lawQueryService.findCurrentLaws(
      {
        ...(lawName && {name: lawName}),
        ...(kind && {kind}),
        ...(regionCode && {regionCode: In(regionCodesOf(regionCode))}),
      },
      seoulToday(),
    )
    const lawByVersion = new Map(
      currentLaws.map((current) => [current.version.id, current]),
    )
    const toQuery = () => this.toChunkQuery(vector!, [...lawByVersion.keys()])
    const referenced = await this.findReferenced(
      toQuery,
      question,
      currentLaws,
      limit,
    )
    const similar = await toQuery()
      .orderBy('distance', 'ASC')
      .limit(limit)
      .getRawMany<ChunkRow>()
    const rows = [
      ...referenced.map((row) => ({...row, matchedBy: '번호' as const})),
      ...similar.map((row) => ({...row, matchedBy: '벡터' as const})),
    ]
    return uniqBy(rows, ({id, lawVersionId}) => `${id} ${lawVersionId}`)
      .slice(0, limit)
      .map(({lawVersionId, distance, path, title, seq, content, matchedBy}) => {
        const {law, sourceUrl} = lawByVersion.get(lawVersionId)!
        const score = Number((1 - distance).toFixed(4))
        const {name} = law
        return {
          matchedBy,
          score,
          lawName: name,
          path,
          title,
          seq,
          content,
          sourceUrl,
        }
      })
  }

  /** 법마다 저장한 조각 수. 지난 시행본의 글에 붙은 조각도 센다. */
  async findStatus(): Promise<ChunkStatus[]> {
    const rows = await this.db
      .getRepository(ProvisionChunk)
      .createQueryBuilder('chunk')
      .innerJoin('provision_text', 'text', 'text.id = chunk.textId')
      .innerJoin('provision', 'provision', 'provision.id = text.provision_id')
      .innerJoin('law', 'law', 'law.id = provision.law_id')
      .select('law.name', 'lawName')
      .addSelect('chunk.embeddingModel', 'embeddingModel')
      .addSelect('COUNT(DISTINCT chunk.textId)::int', 'provisionCount')
      .addSelect('COUNT(*)::int', 'chunkCount')
      .groupBy('law.id')
      .addGroupBy('chunk.embeddingModel')
      .orderBy('law.id')
      .getRawMany<ChunkStatus>()
    return rows
  }

  // 시행 중인 버전에 놓인 조각과, 질문과의 거리
  private toChunkQuery(
    vector: number[],
    versionIds: string[],
  ): SelectQueryBuilder<ProvisionChunk> {
    return this.db
      .getRepository(ProvisionChunk)
      .createQueryBuilder('chunk')
      .innerJoin(LawVersionProvision, 'placed', 'placed.textId = chunk.textId')
      .innerJoin('placed.provision', 'provision')
      .innerJoin('placed.text', 'text')
      .select('chunk.id', 'id')
      .addSelect('placed.lawVersionId', 'lawVersionId')
      .addSelect('provision.path', 'path')
      .addSelect('text.title', 'title')
      .addSelect('chunk.seq', 'seq')
      .addSelect('chunk.content', 'content')
      .addSelect('chunk.embedding <=> :vector', 'distance')
      .where('chunk.embeddingModel = :model')
      .andWhere('placed.lawVersionId = ANY(:versionIds)')
      .setParameters({
        vector: JSON.stringify(vector),
        model: this.embeddingService.model,
        versionIds,
      })
  }

  // 질문에 적힌 번호의 조각. 조문이 여럿이면 저마다의 첫 조각부터 보여 준다
  private async findReferenced(
    toQuery: () => SelectQueryBuilder<ProvisionChunk>,
    question: string,
    currentLaws: CurrentLaw[],
    limit: number,
  ): Promise<ChunkRow[]> {
    const laws = currentLaws.map(
      ({law: {name, abbreviation}, version: {id}}) => ({
        name,
        abbreviation,
        id,
      }),
    )
    const places = findProvisionReferences(question, laws).flatMap(
      ({law: {id}, paths}) => paths.map((path) => ({id, path})),
    )
    if (places.length === 0) return []
    return toQuery()
      .andWhere(
        `(placed.lawVersionId, provision.path) IN (
          SELECT * FROM unnest(:placeVersionIds::bigint[], :placePaths::text[])
        )`,
        {
          placeVersionIds: places.map(({id}) => id),
          placePaths: places.map(({path}) => path),
        },
      )
      .orderBy('chunk.seq', 'ASC')
      .addOrderBy('distance', 'ASC')
      .limit(limit)
      .getRawMany<ChunkRow>()
  }
}
