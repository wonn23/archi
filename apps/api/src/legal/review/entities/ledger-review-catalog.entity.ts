import {Column, Entity, ForeignKey, PrimaryColumn} from 'typeorm'
import {SearchGeneration} from '@/legal/search/entities/search-generation.entity'

@Entity({
  schema: 'ledger',
  name: 'review_catalog',
  comment:
    '신축 검토 목록의 각 버전을 검색 색인과 연결하고 탐색 방법을 정의한다.',
})
@ForeignKey(() => SearchGeneration, ['generation'], ['id'], {
  name: 'review_catalog_generation_fkey',
})
export class LedgerReviewCatalog {
  @PrimaryColumn({
    type: 'text',
    primaryKeyConstraintName: 'review_catalog_pkey',
    comment: '검토 목록 식별자',
  })
  catalog: string

  @Column({type: 'text', comment: '검토 목록의 작성 기준 버전'})
  version: string

  @Column({type: 'bigint', comment: '목록이 참조하는 검색 색인 세대 ID'})
  generation: string

  @Column({type: 'text', comment: '검토 목록 내용의 검증 지문'})
  digest: string

  @Column({type: 'jsonb', comment: '검토 대상과 탐색 경로를 정의하는 명세'})
  spec: unknown

  @Column({
    type: 'timestamptz',
    default: () => 'clock_timestamp()',
    comment: '검토 목록을 게시한 시각',
  })
  published: Date
}
