import {LegalProvision} from '@/legal/document/entities/legal-provision.entity'
import {Rule} from '@/legal/rules/entities/rule.entity'
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import {ReviewFinding} from './review-finding.entity'
import type {TopicProvisionRole} from './review-topic-provision.entity'

@Entity({
  name: 'review_evidence',
  comment:
    '검토 결과의 근거로 본 조문과 규칙. 검토할 때 본 그 버전의 조문을 가리킨다.',
})
export class ReviewEvidence {
  @PrimaryGeneratedColumn({type: 'bigint', comment: '검토 근거 ID'})
  id: string

  @Index('review_evidence_finding_idx')
  @Column({type: 'bigint', comment: '주제별 결과(review_finding.id)'})
  findingId: string

  @ManyToOne(() => ReviewFinding, ({evidence}) => evidence, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({
    name: 'findingId',
    foreignKeyConstraintName: 'review_evidence_finding_fk',
  })
  finding: ReviewFinding

  @Index('review_evidence_provision_idx')
  @Column({type: 'bigint', comment: '근거로 본 조문(legal_provision.id)'})
  provisionId: string

  @ManyToOne(() => LegalProvision, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'provisionId',
    foreignKeyConstraintName: 'review_evidence_provision_fk',
  })
  provision: LegalProvision

  @Column({
    type: 'bigint',
    nullable: true,
    comment: '계산에 쓴 규칙(rule.id). 조문만 확인했으면 null',
  })
  ruleId: string | null

  @ManyToOne(() => Rule, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'ruleId',
    foreignKeyConstraintName: 'review_evidence_rule_fk',
  })
  rule: Rule | null

  @Column({length: 8, comment: '조문의 역할(필수, 조건, 예외, 참고)'})
  role: TopicProvisionRole
}
