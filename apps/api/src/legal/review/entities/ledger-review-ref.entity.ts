import {Check, Column, Entity, ForeignKey, PrimaryColumn, Unique} from 'typeorm'
import {LedgerFragment} from '@/legal/ledger/entities/ledger-fragment.entity'
import {LedgerReviewCatalog} from './ledger-review-catalog.entity'

@Entity({
  schema: 'ledger',
  name: 'review_ref',
  comment:
    '검토 목록의 근거 키를 실제 판본과 조문에 연결하고 미확인 근거도 구분한다.',
})
@Check(
  'review_ref_check',
  `(num_nonnulls(fragment_id, unit_id, edition_id) = ANY (ARRAY[0, 3]))`,
)
@Check(
  'review_ref_check1',
  `((fragment_id IS NULL) = ((spec ->> 'reason'::text) IS NOT NULL))`,
)
@Unique('review_ref_catalog_ref_fragment_id_key', [
  'catalog',
  'ref',
  'fragmentId',
])
@Unique('review_ref_catalog_ref_unit_id_key', ['catalog', 'ref', 'unitId'])
@ForeignKey(() => LedgerReviewCatalog, ['catalog'], ['catalog'], {
  name: 'review_ref_catalog_fkey',
  deferrable: 'INITIALLY DEFERRED',
})
@ForeignKey(() => LedgerFragment, ['fragmentId', 'unitId'], ['id', 'unitId'], {
  name: 'review_ref_fragment_id_unit_id_fkey',
})
@ForeignKey(
  () => LedgerFragment,
  ['fragmentId', 'editionId'],
  ['id', 'editionId'],
  {name: 'review_ref_fragment_id_edition_id_fkey'},
)
export class LedgerReviewRef {
  @PrimaryColumn({
    type: 'text',
    primaryKeyConstraintName: 'review_ref_pkey',
    comment: '근거가 속한 검토 목록 식별자',
  })
  catalog: string

  @PrimaryColumn({
    type: 'text',
    primaryKeyConstraintName: 'review_ref_pkey',
    comment: '목록 내부에서 근거를 가리키는 키',
  })
  ref: string

  @Column({type: 'jsonb', comment: '인용 위치·본문 지문 또는 미확인 사유'})
  spec: unknown

  @Column({
    name: 'fragment_id',
    type: 'bigint',
    nullable: true,
    comment: '확인한 판본의 조문 조각 ID',
  })
  fragmentId: string | null

  @Column({
    name: 'unit_id',
    type: 'bigint',
    nullable: true,
    comment: '판본 간 연결에 쓰는 조문 단위 ID',
  })
  unitId: string | null

  @Column({
    name: 'edition_id',
    type: 'bigint',
    nullable: true,
    comment: '근거가 속한 판본 ID',
  })
  editionId: string | null
}
