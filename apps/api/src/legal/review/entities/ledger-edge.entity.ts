import {
  Check,
  Column,
  Entity,
  ForeignKey,
  Index,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {LedgerReviewRef} from './ledger-review-ref.entity'

@Entity({
  schema: 'ledger',
  name: 'edge',
  comment:
    '신축 근거 탐색에서 한 조문에서 다른 근거로 따라가는 경로를 정의한다.',
})
@Check(
  'edge_kind_check',
  `(kind = ANY (ARRAY['위임'::text, '인용'::text, '별표'::text, '이동'::text]))`,
)
@Check(
  'edge_state_check',
  `(state = ANY (ARRAY['위치확인'::text, '미연결'::text]))`,
)
@Check('edge_check', `((state = '위치확인'::text) = (dst_id IS NOT NULL))`)
@Unique('edge_catalog_code_key', ['catalog', 'code'])
@ForeignKey(
  () => LedgerReviewRef,
  ['catalog', 'srcKey', 'srcId'],
  ['catalog', 'ref', 'fragmentId'],
  {name: 'edge_catalog_src_key_src_id_fkey'},
)
@ForeignKey(
  () => LedgerReviewRef,
  ['catalog', 'targetKey'],
  ['catalog', 'ref'],
  {name: 'edge_catalog_target_key_fkey'},
)
@ForeignKey(
  () => LedgerReviewRef,
  ['catalog', 'targetKey', 'dstId'],
  ['catalog', 'ref', 'fragmentId'],
  {name: 'edge_catalog_target_key_dst_id_fkey'},
)
@Index('review_edge_source', ['catalog', 'srcId', 'context'])
@Index('reverse_edge', ['dstId'])
export class LedgerEdge {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    primaryKeyConstraintName: 'edge_pkey',
    generatedIdentity: 'ALWAYS',
    comment: '탐색 경로 ID',
  })
  id: string

  @Column({type: 'text', comment: '경로가 속한 검토 목록 식별자'})
  catalog: string

  @Column({type: 'text', comment: '목록 안에서 경로를 구분하는 코드'})
  code: string

  @Column({name: 'src_id', type: 'bigint', comment: '출발 조문 조각 ID'})
  srcId: string

  @Column({
    name: 'dst_id',
    type: 'bigint',
    nullable: true,
    comment: '도착 조문 조각 ID. 연결이 미확정이면 비어 있을 수 있다',
  })
  dstId: string | null

  @Column({
    name: 'src_key',
    type: 'text',
    comment: '출발 근거의 검토 목록 참조 키',
  })
  srcKey: string

  @Column({
    name: 'target_key',
    type: 'text',
    comment: '도착 근거의 검토 목록 참조 키',
  })
  targetKey: string

  @Column({type: 'text', comment: '두 근거의 연결 유형(위임·인용·별표·이동)'})
  kind: string

  @Column({type: 'text', comment: '이 경로를 사용하는 검토 조건'})
  context: string

  @Column({
    type: 'text',
    comment: '근거 위치를 확인했으면 위치확인, 연결하지 못했으면 미연결',
  })
  state: string

  @Column({type: 'text', comment: '연결 근거와 추가 확인 사항'})
  note: string

  @Column({
    type: 'tstzrange',
    default: () =>
      "tstzrange(transaction_timestamp(), NULL::timestamp with time zone, '[)'::text)",
    comment: '시스템에서 이 경로 기록을 사용하는 시간 범위',
  })
  recorded: string
}
