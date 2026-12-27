import {
  Check,
  Column,
  Entity,
  ForeignKey,
  Index,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {LedgerTopic} from '@/legal/review/entities/ledger-topic.entity'

@Entity({
  schema: 'ledger',
  name: 'rule',
  comment:
    '법규 검토 규칙을 개정 차수별로 저장한다. 원천 규칙과 검수·승인 정보를 구분한다.',
})
@Check('rule_revision_check', `(revision > 0)`)
@Check(
  'rule_status_check',
  `(status = ANY (ARRAY['검수대기'::text, '반려'::text, '승인'::text]))`,
)
@Check(
  'rule_check',
  `(((status = '승인'::text) AND (NULLIF(TRIM(BOTH FROM approved_by), ''::text) IS NOT NULL) AND (approved_at IS NOT NULL)) OR ((status <> '승인'::text) AND (approved_by IS NULL) AND (approved_at IS NULL)))`,
)
@Check('no_unverified_approval', `(status <> '승인'::text)`)
@Unique('rule_topic_id_revision_key', ['topicId', 'revision'])
@Unique('rule_source_table_source_id_revision_key', [
  'sourceTable',
  'sourceId',
  'revision',
])
@Unique('rule_id_source_table_source_id_key', ['id', 'sourceTable', 'sourceId'])
@ForeignKey(() => LedgerTopic, ['topicId'], ['id'], {
  name: 'rule_topic_id_fkey',
})
@ForeignKey(() => LedgerRule, ['previousId'], ['id'], {
  name: 'rule_previous_id_fkey',
})
@Index('by_rule_area', ['jurisdiction', 'topicId'])
export class LedgerRule {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    primaryKeyConstraintName: 'rule_pkey',
    generatedIdentity: 'ALWAYS',
    comment: '특정 규칙 버전의 ID',
  })
  id: string

  @Column({
    name: 'topic_id',
    type: 'bigint',
    comment: '규칙이 속한 검토 항목 ID',
  })
  topicId: string

  @Column({type: 'bigint', comment: '해당 규칙의 개정 차수'})
  revision: string

  @Column({
    name: 'source_table',
    type: 'text',
    comment: '규칙을 가져온 원천 테이블 이름',
  })
  sourceTable: string

  @Column({name: 'source_id', type: 'bigint', comment: '원천 테이블의 행 ID'})
  sourceId: string

  @Column({type: 'text', comment: '규칙을 적용할 관할'})
  jurisdiction: string

  @Column({
    name: 'previous_id',
    type: 'bigint',
    nullable: true,
    comment: '이 버전이 대체하는 이전 규칙 ID',
  })
  previousId: string | null

  @Column({type: 'jsonb', comment: '검토 입력과 계산 조건을 기술한 식'})
  expression: unknown

  @Column({type: 'text', comment: '계산식을 해석하는 실행기 버전'})
  engine: string

  @Column({type: 'jsonb', comment: '검수에 사용한 자료와 당시의 검증 정보'})
  audit: unknown

  @Column({
    type: 'text',
    comment:
      '검수대기·반려·승인 중 검수 상태. 현재 DB는 승인 상태 저장을 차단한다',
  })
  status: string

  @Column({
    name: 'approved_by',
    type: 'text',
    nullable: true,
    comment: '승인한 검수자 식별명',
  })
  approvedBy: string | null

  @Column({
    name: 'approved_at',
    type: 'timestamptz',
    nullable: true,
    comment: '승인 처리 시각',
  })
  approvedAt: Date | null
}
