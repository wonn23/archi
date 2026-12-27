import type {ReviewApplicability} from '@archi/types'
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {ReviewEvidence} from './review-evidence.entity'
import {ReviewTopic} from './review-topic.entity'
import {Review} from './review.entity'

/** 아직 확인하지 못한 조문 하나 */
export interface PendingProvision {
  title: string
  path: string
  reason: string
}

@Entity({
  name: 'review_finding',
  comment:
    '검토 한 번에서 주제마다 나온 결과. 해당하지 않는 주제도 해당없음으로 남긴다.',
})
@Unique('review_finding_topic_uq', ['reviewId', 'topicId'])
export class ReviewFinding {
  @PrimaryGeneratedColumn({type: 'bigint', comment: '주제별 결과 ID'})
  id: string

  @Column({type: 'uuid', comment: '검토 실행 번호(review.id)'})
  reviewId: string

  @ManyToOne(() => Review, ({findings}) => findings, {onDelete: 'CASCADE'})
  @JoinColumn({
    name: 'reviewId',
    foreignKeyConstraintName: 'review_finding_review_fk',
  })
  review: Review

  @Column({type: 'bigint', comment: '검토 주제(review_topic.id)'})
  topicId: string

  @ManyToOne(() => ReviewTopic, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'topicId',
    foreignKeyConstraintName: 'review_finding_topic_fk',
  })
  topic: ReviewTopic

  @Column({
    length: 8,
    comment: '결과(해당, 해당없음, 적합, 부적합, 직접판단, 확인필요)',
  })
  applicability: ReviewApplicability

  @Column({type: 'jsonb', default: [], comment: '그렇게 본 이유'})
  reasons: string[]

  @Column({
    type: 'jsonb',
    nullable: true,
    comment: '계산 결과와 중간 값. 계산하지 않는 주제면 null',
  })
  output: Record<string, unknown> | null

  @Column({
    type: 'jsonb',
    default: [],
    comment: '아직 확인하지 못한 조문([{title, path, reason}])',
  })
  pending: PendingProvision[]

  @OneToMany(() => ReviewEvidence, ({finding}) => finding)
  evidence: ReviewEvidence[]
}
