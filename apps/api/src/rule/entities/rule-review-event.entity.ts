import type {IndividualReviewStatus} from '@archi/types'
import {
  Check,
  Column,
  Entity,
  ForeignKey,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {Rule} from './rule.entity'
import {ReviewRecord} from './rule-review.entity'

@Entity({
  name: 'rule_review_event',
  comment: '개별 규칙 검수 이력. 취소와 재검토에도 이전 기록을 보존한다.',
})
@Unique('rule_review_event_version_uq', ['ruleId', 'version'])
@Unique('rule_review_event_request_uq', ['requestId'])
@Check('rule_review_event_version_ck', '(version > 0)')
export class RuleReviewEvent extends ReviewRecord {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    generatedIdentity: 'BY DEFAULT',
    comment: '검수 이력 번호',
  })
  id: string

  @Column({type: 'bigint', comment: '검수 대상 규칙 번호(rule.id)'})
  @ForeignKey(() => Rule, {onDelete: 'RESTRICT'})
  ruleId: string

  @Column({type: 'text', comment: '변경 직전의 검수 상태'})
  previousStatus: IndividualReviewStatus

  @Column({type: 'uuid', comment: '중복 제출을 구분하는 요청 식별자'})
  requestId: string

  @Column({type: 'jsonb', comment: '검수 시점의 규칙 내용과 근거 판본 정보'})
  snapshot: Record<string, unknown>
}
