import {
  Check,
  Column,
  Entity,
  ForeignKey,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {LedgerReview} from './ledger-review.entity'
import {LedgerRule} from '@/legal/ledger/entities/ledger-rule.entity'
import {LedgerTopic} from '@/legal/review/entities/ledger-topic.entity'

@Entity({
  schema: 'ledger',
  name: 'finding',
  comment:
    '검토 실행을 분야와 검토 조건별로 나눠 적용 여부와 적합 판정을 따로 저장한다.',
})
@Check('finding_applicability_check', `(applicability = '미확인'::text)`)
@Check('finding_verdict_check', `(verdict = '보류'::text)`)
@Unique('finding_review_id_topic_id_context_key', [
  'reviewId',
  'topicId',
  'context',
])
@ForeignKey(() => LedgerReview, ['reviewId'], ['id'], {
  name: 'finding_review_id_fkey',
})
@ForeignKey(() => LedgerTopic, ['topicId'], ['id'], {
  name: 'finding_topic_id_fkey',
})
@ForeignKey(() => LedgerRule, ['ruleId'], ['id'], {
  name: 'finding_rule_id_fkey',
})
export class LedgerFinding {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    primaryKeyConstraintName: 'finding_pkey',
    generatedIdentity: 'ALWAYS',
    comment: '개별 검토 결과 ID',
  })
  id: string

  @Column({
    name: 'review_id',
    type: 'uuid',
    comment: '이 결과를 만든 검토 실행 ID',
  })
  reviewId: string

  @Column({name: 'topic_id', type: 'bigint', comment: '검토한 분야의 항목 ID'})
  topicId: string

  @Column({
    type: 'jsonb',
    comment: '용도지역·건물 용도 등 결과를 구분하는 조건',
  })
  context: unknown

  @Column({
    name: 'rule_id',
    type: 'bigint',
    nullable: true,
    comment: '판단에 사용한 규칙 버전 ID',
  })
  ruleId: string | null

  @Column({type: 'text', comment: '해당 조건에서 이 기준이 적용되는지 여부'})
  applicability: string

  @Column({type: 'text', comment: '기준과 계획을 비교한 판정'})
  verdict: string

  @Column({type: 'text', comment: '탐색과 판단의 진행 상태'})
  status: string

  @Column({type: 'jsonb', comment: '판단 근거 또는 보류 사유 목록'})
  reasons: unknown

  @Column({type: 'jsonb', comment: '해당 항목의 상세 결과'})
  output: unknown
}
