import {Check, Column, Entity, PrimaryGeneratedColumn, Unique} from 'typeorm'

@Entity({
  schema: 'ledger',
  name: 'crawl',
  comment: '법규 제공처와 수집 범위별로 원본을 가져온 실행 회차를 기록한다.',
})
@Check('crawl_check', `((finished IS NULL) OR (finished >= started))`)
@Unique('crawl_provider_scope_started_key', ['provider', 'scope', 'started'])
export class LedgerCrawl {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    primaryKeyConstraintName: 'crawl_pkey',
    generatedIdentity: 'ALWAYS',
    comment: '수집 회차 ID',
  })
  id: string

  @Column({type: 'text', comment: '자료를 제공한 기관 또는 서비스'})
  provider: string

  @Column({type: 'text', comment: '해당 회차에서 수집한 대상 범위'})
  scope: string

  @Column({type: 'timestamptz', comment: '수집 시작 시각'})
  started: Date

  @Column({type: 'timestamptz', nullable: true, comment: '수집 종료 시각'})
  finished: Date | null

  @Column({type: 'text', comment: '수집 회차의 처리 상태'})
  status: string

  @Column({
    type: 'text',
    nullable: true,
    comment: '다음 수집에서 이어갈 기준점',
  })
  watermark: string | null
}
