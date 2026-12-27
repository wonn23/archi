import {Column, Entity, ForeignKey, Index, PrimaryColumn} from 'typeorm'
import {LedgerEdition} from '@/legal/ledger/entities/ledger-edition.entity'
import {LedgerFragment} from '@/legal/ledger/entities/ledger-fragment.entity'
import {LedgerWork} from '@/legal/ledger/entities/ledger-work.entity'
import {SearchGeneration} from './search-generation.entity'

@Entity({
  schema: 'search',
  name: 'search_doc',
  synchronize: false,
  comment:
    '검색 색인 세대별로 조문 하나의 검색용 본문과 번호·제목·분류 정보를 저장한다.',
})
@ForeignKey(() => SearchGeneration, ['generationId'], ['id'], {
  name: 'search_doc_generation_id_fkey',
})
@ForeignKey(() => LedgerFragment, ['fragmentId'], ['id'], {
  name: 'search_doc_fragment_id_fkey',
})
@ForeignKey(() => LedgerWork, ['workId'], ['id'], {
  name: 'search_doc_work_id_fkey',
})
@ForeignKey(() => LedgerEdition, ['editionId'], ['id'], {
  name: 'search_doc_edition_id_fkey',
})
@Index('by_token', ['tokens'], {type: 'gin'})
@Index('by_number', ['generationId', 'article', 'branchNo'])
@Index('article_path', [
  'generationId',
  'workId',
  'article',
  'branchNo',
  'path',
])
export class SearchDocument {
  @PrimaryColumn({
    name: 'generation_id',
    type: 'bigint',
    primaryKeyConstraintName: 'search_doc_pkey',
    comment: '검색 자료를 포함하는 search.generation 세대 ID',
  })
  generationId: string

  @PrimaryColumn({
    name: 'fragment_id',
    type: 'bigint',
    primaryKeyConstraintName: 'search_doc_pkey',
    comment: '검색 결과에서 열 원문 조각 ID',
  })
  fragmentId: string

  @Column({name: 'work_id', type: 'bigint', comment: '검색 대상 법규 ID'})
  workId: string

  @Column({
    name: 'edition_id',
    type: 'bigint',
    comment: '검색한 조문이 속한 판본 ID',
  })
  editionId: string

  @Column({
    type: 'integer',
    nullable: true,
    comment: '조 번호. 제84조의2라면 84',
  })
  article: number | null

  @Column({
    name: 'branch_no',
    type: 'integer',
    nullable: true,
    comment: '조의 가지번호. 제84조의2라면 2',
  })
  branchNo: number | null

  @Column({type: 'text', comment: '법령에서 조문이나 별표를 찾는 위치'})
  path: string

  @Column({type: 'text', comment: '검색 결과에 사용하는 제목'})
  title: string

  @Column({type: 'text', comment: '부분 문자열 검색용으로 정규화한 본문'})
  compact: string

  @Column({
    type: 'tsvector',
    nullable: true,
    asExpression: "to_tsvector('simple'::regconfig, compact)",
    generatedType: 'STORED',
    insert: false,
    update: false,
    comment: 'compact에서 PostgreSQL이 자동 생성하는 전문 검색 벡터',
  })
  tokens: string | null

  @Column({type: 'jsonb', comment: '조문 종류와 원문 지문 등 검색·검증용 속성'})
  tags: unknown
}
