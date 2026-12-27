import {Check, Column, Entity, ForeignKey, PrimaryColumn} from 'typeorm'
import {LedgerCrawl} from './ledger-crawl.entity'

@Entity({
  schema: 'ledger',
  name: 'fetch_page',
  comment: '목록 수집 시 페이지별 요청과 재시도 결과를 기록해 누락을 점검한다.',
})
@Check('fetch_page_page_check', `(page > 0)`)
@Check('fetch_page_attempt_check', `(attempt > 0)`)
@Check('fetch_page_total_check', `(total >= 0)`)
@ForeignKey(() => LedgerCrawl, ['crawlId'], ['id'], {
  name: 'fetch_page_crawl_id_fkey',
  onDelete: 'RESTRICT',
})
export class LedgerFetchPage {
  @PrimaryColumn({
    name: 'crawl_id',
    type: 'bigint',
    primaryKeyConstraintName: 'fetch_page_pkey',
    comment: '목록을 수집한 회차 ID',
  })
  crawlId: string

  @PrimaryColumn({
    type: 'integer',
    primaryKeyConstraintName: 'fetch_page_pkey',
    comment: '요청한 페이지 번호',
  })
  page: number

  @PrimaryColumn({
    type: 'integer',
    primaryKeyConstraintName: 'fetch_page_pkey',
    comment: '해당 페이지의 요청 차수',
  })
  attempt: number

  @Column({
    type: 'integer',
    nullable: true,
    comment: '제공처가 응답한 전체 항목 수',
  })
  total: number | null

  @Column({type: 'jsonb', comment: '해당 응답에 포함된 항목 ID 목록'})
  ids: unknown

  @Column({type: 'text', nullable: true, comment: '페이지 응답의 비교 지문'})
  digest: string | null

  @Column({type: 'text', comment: '페이지 수집 결과'})
  status: string
}
