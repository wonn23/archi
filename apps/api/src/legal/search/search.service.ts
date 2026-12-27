import {randomUUID} from 'node:crypto'
import {Injectable, HttpException} from '@nestjs/common'
import {DataSource} from 'typeorm'
import type {
  LegalSearchRequest,
  LegalSearchResponse,
  LegalSearchFailure,
} from '@archi/types'
import {context, rank, type Hit, type Title} from './ranking'
import {compact} from './query'

const failure = (status: number, code: string, message: string) =>
  new HttpException(
    {
      error: {code, retryable: status !== 400, message},
      nextCursor: null,
    } satisfies LegalSearchFailure,
    status,
  )
const expired = () =>
  failure(409, '조회세대만료', '첫 페이지부터 다시 조회하세요.')
type Result = ReturnType<typeof rank>
type Page = {
  key: string
  generation: number
  offset: number
  until: number
  result: Result
}
type Gen = {id: number; known: Date; epoch: string}
const cacheLimit = 80
@Injectable()
export class SearchService {
  private readonly pages = new Map<string, Page>()
  private readonly cache = new Map<string, Promise<Result>>()
  private readonly titles = new Map<number, Title[]>()
  constructor(private readonly db: DataSource) {}
  async search(request: LegalSearchRequest): Promise<LegalSearchResponse> {
    const {query, asOf, jurisdiction, limit = 10, cursor} = request
    const area = jurisdiction?.trim() ?? ''
    const args = JSON.stringify([query, asOf, area, limit])
    const page = cursor ? this.pages.get(cursor) : undefined
    if (cursor && (!page || page.until < Date.now())) throw expired()
    const [g]: Gen[] = await this.db.query(
      `SELECT id::int,known_at AS known,(SELECT concat(count(*),':',max(epoch)) FROM ledger.hold WHERE cleared IS NULL) epoch
 FROM search.generation WHERE catalog='S2-A-v2' AND analyzer='NFC2' AND ranker='검색2' AND
 (($1::bigint IS NULL AND state='활성') OR (id=$1 AND state IN ('보존','활성')))`,
      [page?.generation ?? null],
    )
    if (!g)
      throw cursor
        ? expired()
        : failure(503, '검색불가', '검증된 검색 세대가 없습니다.')
    const key = JSON.stringify([args, g.id, g.epoch])
    if (page && page.key !== key) throw expired()
    let pending = this.cache.get(key)
    if (!pending && !page) {
      if (this.cache.size >= cacheLimit)
        this.cache.delete([...this.cache.keys()][0])
      pending = this.collect(g.id, query, asOf, area).catch((e: unknown) => {
        this.cache.delete(key)
        throw e
      })
      this.cache.set(key, pending)
    }
    const result = page?.result ?? (await pending!)
    const offset = page?.offset ?? 0
    const {items, missing, suggestions} = result
    const nextCursor = items.length > offset + limit ? randomUUID() : null
    if (nextCursor) {
      if (this.pages.size >= 500) this.pages.delete([...this.pages.keys()][0])
      this.pages.set(nextCursor, {
        generation: g.id,
        key,
        offset: offset + limit,
        result,
        until: Date.now() + 900000,
      })
    }
    return {
      generationId: g.id,
      knownAt: g.known.toISOString(),
      asOf,
      items: items.slice(offset, offset + limit),
      missing,
      suggestions,
      coverage: 'S0 선별 원문 · 효력과 적용 여부 미검토',
      complete: !missing.length,
      nextCursor,
      error: null,
    }
  }
  private async collect(
    id: number,
    query: string,
    asOf: string,
    area: string,
  ): Promise<Result> {
    let titles = this.titles.get(id)
    if (!titles) {
      const [row]: {titles: Title[]}[] = await this.db.query(
        "SELECT manifest->'titles' titles FROM search.generation WHERE id=$1",
        [id],
      )
      titles = row.titles
      this.titles.set(id, titles)
    }
    const ctx = context(query, asOf, area, titles)
    const {parsed, allowed, exact} = ctx
    const {path, words, suggestions} = parsed
    if (suggestions.length)
      return {items: [], missing: ['검색어 확인 필요'], suggestions}
    const editionIds = allowed.map((t) => t.edition).filter(Boolean)
    if (!editionIds.length) return rank(ctx, [])
    const args: unknown[] = [id, editionIds]
    let filter = ''
    if (exact) {
      const number = path.match(/^제(\d+)조(?:의(\d+))?/)
      if (number) {
        args.push(+number[1], Number(number[2] ?? 0))
        filter = 'AND s.article=$3 AND s.branch_no=$4'
      } else if (path) {
        args.push(path + '%')
        filter = "AND replace(s.path,' ','') LIKE $3"
      }
    } else {
      const values = words.map(compact)
      if (words.includes('대지안의공지')) values.push('대지의공지')
      if (words.includes('건축선')) values.push('도로의구조와너비')
      if (words.includes('장애인전용주차구역'))
        values.push('주차장의주차구획', '부설주차장의설치대상')
      if (words.includes('건축선') || words.includes('근린생활시설'))
        values.push('제2조(정의)')
      args.push(values.map((w) => '%' + w.replace(/[\\%_]/g, '\\$&') + '%'))
      filter = 'AND s.compact LIKE ANY($3::text[])'
    }
    const rows: Hit[] = await this.db.query(
      `SELECT s.fragment_id::int id,s.edition_id::int edition,s.path,f.body,f.digest,f.deleted,
 CASE WHEN s.path LIKE '별표 %' OR s.path LIKE '별지 %' THEN EXISTS(
 SELECT FROM ledger.component c WHERE c.edition_id=s.edition_id AND c.locator LIKE s.path||'/F%' AND c.state='미확인') ELSE false END "filePending"
 FROM search.search_doc s JOIN ledger.fragment f ON f.id=s.fragment_id AND f.edition_id=s.edition_id
 WHERE s.generation_id=$1 AND s.edition_id=ANY($2::bigint[]) ` +
        filter +
        ` ORDER BY CASE WHEN s.tags->>'kind' IN ('조','별표') THEN 0 ELSE 1 END,s.fragment_id LIMIT 5001`,
      args,
    )
    const ranked = rank(ctx, rows)
    if (rows.length > 5000)
      ranked.missing.push(
        '후보가 많습니다. 법령명과 조문 번호로 범위를 좁혀 주세요.',
      )
    return {...ranked, items: ranked.items.slice(0, 1000)}
  }
}
