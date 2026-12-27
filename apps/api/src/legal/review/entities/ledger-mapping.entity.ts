import {Check, Column, Entity, ForeignKey, PrimaryColumn} from 'typeorm'
import {LedgerReviewRef} from './ledger-review-ref.entity'
import {LedgerTopic} from './ledger-topic.entity'

@Entity({
  schema: 'ledger',
  name: 'mapping',
  comment:
    '검토 항목과 조문 단위를 연결하고 해당 근거를 사용할 조건을 정의한다.',
})
@Check(
  'mapping_role_check',
  `(role = ANY (ARRAY['필수'::text, '조건'::text, '예외'::text, '참고'::text]))`,
)
@ForeignKey(() => LedgerTopic, ['topicId'], ['id'], {
  name: 'mapping_topic_id_fkey',
})
@ForeignKey(
  () => LedgerReviewRef,
  ['catalog', 'context', 'unitId'],
  ['catalog', 'ref', 'unitId'],
  {name: 'mapping_catalog_context_unit_id_fkey'},
)
export class LedgerMapping {
  @PrimaryColumn({
    name: 'topic_id',
    type: 'bigint',
    primaryKeyConstraintName: 'mapping_pkey',
    comment: '검토 목록의 항목 ID',
  })
  topicId: string

  @PrimaryColumn({
    name: 'unit_id',
    type: 'bigint',
    primaryKeyConstraintName: 'mapping_pkey',
    comment: '참조하는 조문 단위 ID',
  })
  unitId: string

  @PrimaryColumn({
    type: 'text',
    primaryKeyConstraintName: 'mapping_pkey',
    comment: '항목 안에서 해당 근거의 역할(필수·조건·예외·참고)',
  })
  role: string

  @PrimaryColumn({
    type: 'text',
    primaryKeyConstraintName: 'mapping_pkey',
    comment: '검토 목록에서 근거를 찾는 참조 키',
  })
  context: string

  @Column({
    name: 'condition_spec',
    type: 'jsonb',
    comment: '이 근거를 확인해야 하는 입력 조건',
  })
  conditionSpec: unknown

  @Column({type: 'text', comment: '매핑을 정의한 검토 목록 식별자'})
  catalog: string
}
