import {seoulToday} from '@/common/utils/seoul-today'
import {EmbeddingService} from '@/embedding/embedding.service'
import {LawVersionProvision} from '@/law/entities/law-version-provision.entity'
import type {Law, LawKind} from '@/law/entities/law.entity'
import {ProvisionChunk} from '@/law/entities/provision-chunk.entity'
import {findChunkChanges} from '@/law/utils/chunk-changes'
import type {ChunkDraft} from '@/law/utils/provision-chunks'
import {DELETED_HASH, WHOLE_LAW_PATH} from '@/law/utils/provision-draft'
import {
  planKeywordSearch,
  toKeywordSearchSql,
  WORD_COUNT_SQL,
  type WordCount,
} from '@/law/utils/keyword-search'
import {insertAt, mergeRanks} from '@/law/utils/merge-ranks'
import {findProvisionReferences} from '@/law/utils/provision-reference'
import {
  hasTerm,
  isKeywordOnly,
  toChunkWords,
  toQuestionTerms,
  toQuestionWords,
} from '@/law/utils/search-words'
import {regionCodesOf} from '@/rule/utils/region-codes'
import {Injectable} from '@nestjs/common'
import {InjectDataSource} from '@nestjs/typeorm'
import {chunk, groupBy, isEqual, uniq, uniqBy} from 'lodash'
import {type DataSource, In, type SelectQueryBuilder} from 'typeorm'
import {type CurrentLaw, LawQueryService} from './law-query.service'

export interface ChunkSaveResult {
  /** 저장돼 있는 조각 수 */
  totalCount: number
  /** 이번에 새로 임베딩한 조각 수 */
  embeddedCount: number
  /** 글이 바뀌거나 없어져 지운 조각 수 */
  removedCount: number
  /** 벡터는 두고 단어 검색에 쓰는 낱말만 고친 조각 수 */
  rewordedCount: number
}

export interface ChunkSearchParams {
  question: string
  limit: number
  lawName?: string
  kind?: LawKind
  /** 대지의 지역코드나 PNU. 국가 법령과 이 지역을 관할하는 조례에서만 찾는다 */
  regionCode?: string
  /** 없으면 '함께' */
  mode?: SearchMode
}

/** 조각을 찾은 방법. 질문에 적힌 조문 번호, 질문과의 유사도(의미), 질문에 있는 단어(키워드), 의미와 키워드 둘 다 */
export type ChunkMatch = '번호' | '의미' | '키워드' | '의미+키워드'

/** 검색 방식. '함께'가 기본이고, 나머지는 한 방식의 순위만 따로 견줄 때 쓴다 */
export type SearchMode = '의미' | '키워드' | '함께'

export interface FoundChunk {
  id: string
  matchedBy: ChunkMatch
  /** 질문과의 코사인 유사도. 1에 가까울수록 비슷하다. 순위는 번호와 단어도 보고 정하므로 점수 순서와 다를 수 있다 */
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

interface RankedRow extends ChunkRow {
  key: string
}

// 같은 조각이 여러 버전에 놓일 수 있어 버전까지 견준다
const withKey = (row: ChunkRow): RankedRow => ({
  ...row,
  key: `${row.id} ${row.lawVersionId}`,
})

// Ollama에 한 번에 보내는 글의 수
const EMBED_BATCH_SIZE = 32
const INSERT_SIZE = 200

// 벡터와 단어로 저마다 찾아 순위를 합칠 조각 수
const CANDIDATE_COUNT = 50
// 벡터 순위를 1로 볼 때 단어 순위의 비중. 문장은 뜻으로 찾는 편이 낫고, 단어만 적은 질문은 글자로 찾는 편이 낫다
const SENTENCE_WORD_WEIGHT = 0.2
const KEYWORD_WORD_WEIGHT = 2
// 벡터로 찾은 앞쪽 조각에 질문의 드문 말이 없으면 벡터가 그 말을 알아듣지 못한 것으로 보고, 그 말이 든 조각을 3위와 5위에 둔다
const CHECKED_TOP_COUNT = 5
const RARE_TERM_RATIO = 0.012
const RESCUED_POSITIONS = [2, 4]
// 부칙은 옛 시행일과 경과조치라 본문보다 앞에 나오면 안 된다. 부칙을 묻는 질문에서만 찾는다
const ADDENDA_QUESTION = /부칙|경과\s*조치|적용례/

// 말마다 그 말이 든 조각의 비율
const TERM_RATIO_SQL = `
  SELECT (
    SELECT count(*) FROM provision_chunk
    WHERE embedding_model = $1 AND words @> ARRAY(SELECT jsonb_array_elements_text(term))
  )::float8 / greatest((SELECT count(*) FROM provision_chunk WHERE embedding_model = $1), 1) AS ratio
  FROM jsonb_array_elements($2::jsonb) WITH ORDINALITY AS terms(term, place)
  ORDER BY place
`

// 읽지 못하는 별표 파일을 날마다 다시 읽지 않게, 시행되거나 저장한 날부터 이만큼만 빠진 것으로 본다
const FILE_RETRY_DAYS = 7

// 글이 있는 자리는 조각이 있어야 한다. 글 없이 파일만 있는 별표는 처음부터 읽지 못한 파일일 수 있어, 개정으로 새로 생기거나 바뀐 것만 본다
const UNEMBEDDED_LAW_SQL = `
  WITH embedded AS (
    SELECT DISTINCT provision.law_id
    FROM provision_chunk chunk
    JOIN provision_text text ON text.id = chunk.text_id
    JOIN provision ON provision.id = text.provision_id
    WHERE chunk.embedding_model = $1
  )
  SELECT DISTINCT law.id, law.name
  FROM law_version_provision placed
  JOIN provision ON provision.id = placed.provision_id
  JOIN provision_text text ON text.id = placed.text_id
  JOIN law ON law.id = provision.law_id
  JOIN law_version version ON version.id = placed.law_version_id
  WHERE placed.law_version_id = ANY($2::bigint[])
    AND provision.path <> $3
    AND text.content_hash <> $4
    AND NOT EXISTS (
      SELECT 1 FROM provision_chunk chunk
      WHERE chunk.text_id = text.id AND chunk.embedding_model = $1
    )
    AND law.id IN (SELECT law_id FROM embedded)
    AND (
      text.body <> ''
      OR (
        text.files <> '[]'::jsonb
        AND GREATEST(
          version.effective_date,
          (version.content_saved_at AT TIME ZONE 'Asia/Seoul')::date
        ) > $5::date - $6::int
        AND EXISTS (
          SELECT 1 FROM law_version older
          WHERE older.law_id = law.id
            AND older.effective_date < version.effective_date
        )
        AND NOT EXISTS (
          SELECT 1 FROM law_version older
          JOIN law_version_provision kept ON kept.law_version_id = older.id
          WHERE older.law_id = law.id
            AND older.effective_date < version.effective_date
            AND kept.text_id = text.id
        )
      )
    )
  ORDER BY law.id
`

interface NeighborRow {
  foundId: string
  id: string
  seq: number
  content: string
}

const NEIGHBOR_SQL = `
  SELECT found.id AS "foundId", near.id, near.seq, near.content
  FROM provision_chunk found
  JOIN provision_chunk near
    ON near.text_id = found.text_id
    AND near.embedding_model = found.embedding_model
    AND near.seq IN (found.seq - 1, found.seq + 1)
  WHERE found.id = ANY($1::bigint[])
  ORDER BY found.id, near.seq
`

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
      select: {id: true, textId: true, seq: true, content: true, words: true},
      where: {
        textId: In(uniq(drafts.map(({textId}) => textId))),
        embeddingModel,
      },
    })
    const {added, removed} = findChunkChanges(saved, drafts)
    const removedIds = removed.map(({id}) => id)
    // 낱말을 나누는 방식이 바뀌었거나 아직 낱말이 없는 조각
    const reworded = saved
      .filter(({id}) => !removedIds.includes(id))
      .map(({id, content, words}) => ({
        id,
        words: toChunkWords(content),
        savedWords: words,
      }))
      .filter(({words, savedWords}) => !isEqual(words, savedWords))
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
      words: toChunkWords(content),
      embeddingModel,
      embedding: vectors[index]!,
    }))
    await this.db.transaction(async (manager) => {
      const hasRemoved = removedIds.length > 0
      if (hasRemoved) await manager.delete(ProvisionChunk, {id: In(removedIds)})
      for (const values of chunk(rows, INSERT_SIZE)) {
        await manager.insert(ProvisionChunk, values)
      }
      for (const {id, words} of reworded) {
        await manager.update(ProvisionChunk, id, {words})
      }
    })
    return {
      totalCount: drafts.length,
      embeddedCount: added.length,
      removedCount: removed.length,
      rewordedCount: reworded.length,
    }
  }

  /**
   * 질문에 맞는 조각을 찾는다. 질문에 "건축법 제61조"처럼 번호가 있으면 그 조문을 맨 앞에 두고,
   * 나머지는 질문과의 유사도와 질문에 있는 단어로 저마다 찾아 순위를 합친다.
   * 오늘 시행 중인 법에서만 찾고, 부칙은 부칙을 묻는 질문에서만 찾는다.
   * mode가 '의미'나 '키워드'면 번호로 찾지 않고 그 방식의 순위만 준다.
   */
  async search(params: ChunkSearchParams): Promise<FoundChunk[]> {
    const {question, limit, mode = '함께'} = params
    const [[vector], currentLaws] = await Promise.all([
      this.embeddingService.embedTexts([question]),
      this.findSearchedLaws(params),
    ])
    const lawByVersion = new Map(
      currentLaws.map((current) => [current.version.id, current]),
    )
    const versionIds = [...lawByVersion.keys()]
    const toQuery = () => this.toChunkQuery(vector!, versionIds)
    const [referenced, similar, worded] = await Promise.all([
      mode === '함께'
        ? this.findReferenced(toQuery, question, currentLaws, limit)
        : [],
      mode === '키워드' ? [] : this.findSimilar(toQuery, question),
      mode === '의미' ? [] : this.findWorded(vector!, versionIds, question),
    ])
    const ranked = await this.rankTogether(question, similar, worded)
    const similarKeys = new Set(similar.map(({key}) => key))
    const wordedKeys = new Set(worded.map(({key}) => key))
    const matchOf = (key: string): ChunkMatch => {
      if (!wordedKeys.has(key)) return '의미'
      return similarKeys.has(key) ? '의미+키워드' : '키워드'
    }
    const rows = [
      ...referenced.map((row) => ({...row, matchedBy: '번호' as const})),
      ...ranked.map((row) => ({...row, matchedBy: matchOf(row.key)})),
    ]
    return uniqBy(rows, 'key')
      .slice(0, limit)
      .map((row) => {
        const {id, lawVersionId, distance, path, title, seq, content} = row
        const {law, sourceUrl} = lawByVersion.get(lawVersionId)!
        const score = Number((1 - distance).toFixed(4))
        const {name} = law
        return {
          id,
          matchedBy: row.matchedBy,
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

  /**
   * 찾은 조각마다 같은 조문의 바로 앞뒤 조각을 붙인다. 단서와 예외가 다음 조각에 있을 수 있기 때문이다.
   * 찾은 순서는 그대로 두고, 앞뒤 조각은 찾은 조각의 바로 뒤에 놓는다.
   */
  async withNeighbors(found: FoundChunk[]): Promise<FoundChunk[]> {
    if (found.length === 0) return []
    const rows = await this.db.query<NeighborRow[]>(NEIGHBOR_SQL, [
      found.map(({id}) => id),
    ])
    const neighborsByChunk = groupBy(rows, 'foundId')
    return found.flatMap((item) => [
      item,
      ...(neighborsByChunk[item.id] ?? []).map(({id, seq, content}) => ({
        ...item,
        id,
        seq,
        content,
      })),
    ])
  }

  /**
   * 임베딩한 법 가운데 오늘 시행 중인 글의 일부에 조각이 없는 것. 개정이 시행되면 바뀐 조문이 검색에서 빠지므로 다시 임베딩해야 한다.
   * 한 번도 임베딩하지 않은 법은 일부러 뺀 것이라 주지 않는다.
   */
  async findUnembeddedLaws(): Promise<Pick<Law, 'id' | 'name'>[]> {
    const {model} = this.embeddingService
    const today = seoulToday()
    const currentLaws = await this.lawQueryService.findCurrentLaws({}, today)
    return this.db.query<Pick<Law, 'id' | 'name'>[]>(UNEMBEDDED_LAW_SQL, [
      model,
      currentLaws.map(({version}) => version.id),
      WHOLE_LAW_PATH,
      DELETED_HASH,
      today,
      FILE_RETRY_DAYS,
    ])
  }

  /** 적은 글 가운데 지금 모델의 조각이 있는 것 */
  async findEmbeddedTextIds(textIds: readonly string[]): Promise<string[]> {
    const {model: embeddingModel} = this.embeddingService
    const rows = await this.db.getRepository(ProvisionChunk).find({
      select: {id: true, textId: true},
      where: {textId: In([...textIds]), embeddingModel},
    })
    return uniq(rows.map(({textId}) => textId))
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

  // 거르는 조건에 맞는, 오늘 시행 중인 법
  private findSearchedLaws(params: ChunkSearchParams): Promise<CurrentLaw[]> {
    const {lawName, kind, regionCode} = params
    return this.lawQueryService.findCurrentLaws(
      {
        ...(lawName && {name: lawName}),
        ...(kind && {kind}),
        ...(regionCode && {regionCode: In(regionCodesOf(regionCode))}),
      },
      seoulToday(),
    )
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

  // 유사도 순위와 단어 순위를 합치고, 벡터가 놓친 드문 말이 든 조각을 앞으로 올린다
  private async rankTogether(
    question: string,
    similar: RankedRow[],
    worded: RankedRow[],
  ): Promise<RankedRow[]> {
    const isSingleRank = similar.length === 0 || worded.length === 0
    if (isSingleRank) return [...similar, ...worded]
    if (isKeywordOnly(question))
      return mergeRanks(similar, worded, KEYWORD_WORD_WEIGHT)
    const merged = mergeRanks(similar, worded, SENTENCE_WORD_WEIGHT)
    const top = similar.slice(0, CHECKED_TOP_COUNT)
    const missedTerms = toQuestionTerms(question).filter(
      (term) => !top.some(({content}) => hasTerm(content, term)),
    )
    if (missedTerms.length === 0) return merged
    const ratios = await this.db.query<{ratio: number}[]>(TERM_RATIO_SQL, [
      this.embeddingService.model,
      JSON.stringify(missedTerms),
    ])
    const rareTerms = missedTerms.filter(
      (_, index) => ratios[index]!.ratio <= RARE_TERM_RATIO,
    )
    const rescued = worded.filter(({content}) =>
      rareTerms.some((term) => hasTerm(content, term)),
    )
    return insertAt(merged, rescued, RESCUED_POSITIONS)
  }

  private async findSimilar(
    toQuery: () => SelectQueryBuilder<ProvisionChunk>,
    question: string,
  ): Promise<RankedRow[]> {
    const query = toQuery().orderBy('distance', 'ASC').limit(CANDIDATE_COUNT)
    const isAddendaWanted = ADDENDA_QUESTION.test(question)
    if (!isAddendaWanted) query.andWhere(`provision.path NOT LIKE '부칙%'`)
    return (await query.getRawMany<ChunkRow>()).map(withKey)
  }

  // '농막'처럼 뜻만으로는 찾지 못하는 말을 글자로 찾는다
  private async findWorded(
    vector: number[],
    versionIds: string[],
    question: string,
  ): Promise<RankedRow[]> {
    const words = toQuestionWords(question)
    if (words.length === 0) return []
    const {model} = this.embeddingService
    const counts = await this.db.query<(WordCount & {total: number})[]>(
      WORD_COUNT_SQL,
      [model, words],
    )
    const plan = planKeywordSearch(counts, counts[0]?.total ?? 0)
    if (!plan) return []
    const {candidateWords, needsAll, words: scoredWords, weights} = plan
    const rows = await this.db.query<ChunkRow[]>(toKeywordSearchSql(needsAll), [
      model,
      versionIds,
      candidateWords,
      scoredWords,
      weights,
      CANDIDATE_COUNT,
      JSON.stringify(vector),
      ADDENDA_QUESTION.test(question),
    ])
    return rows.map(withKey)
  }

  // 질문에 적힌 번호의 조각. 조문이 여럿이면 저마다의 첫 조각부터 보여 준다
  private async findReferenced(
    toQuery: () => SelectQueryBuilder<ProvisionChunk>,
    question: string,
    currentLaws: CurrentLaw[],
    limit: number,
  ): Promise<RankedRow[]> {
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
    const rows = await toQuery()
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
    return rows.map(withKey)
  }
}
