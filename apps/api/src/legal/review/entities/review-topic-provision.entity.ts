import {LegalSource} from '@/legal/document/entities/legal-source.entity'
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {ReviewTopic} from './review-topic.entity'

export type TopicProvisionRole = '필수' | '조건' | '예외' | '참고'

@Entity({
  name: 'review_topic_provision',
  comment:
    '검토 주제마다 확인할 조문을 법과 조문 위치로 잇는다. 어느 버전인지는 검토 기준일로 고른다.',
})
@Unique('review_topic_provision_uq', [
  'topicId',
  'legalSourceId',
  'path',
  'role',
])
export class ReviewTopicProvision {
  @PrimaryGeneratedColumn({type: 'bigint', comment: '주제와 조문 연결의 ID'})
  id: string

  @Column({type: 'bigint', comment: '검토 주제(review_topic.id)'})
  topicId: string

  @ManyToOne(() => ReviewTopic, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'topicId',
    foreignKeyConstraintName: 'review_topic_provision_topic_fk',
  })
  topic: ReviewTopic

  @Index('review_topic_provision_source_idx')
  @Column({type: 'bigint', comment: '확인할 법(legal_source.id)'})
  legalSourceId: string

  @ManyToOne(() => LegalSource, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'legalSourceId',
    foreignKeyConstraintName: 'review_topic_provision_source_fk',
  })
  legalSource: LegalSource

  @Column({
    length: 64,
    comment: '확인할 조문의 위치. legal_provision.path와 같은 표기',
  })
  path: string

  @Column({length: 8, comment: '조문의 역할(필수, 조건, 예외, 참고)'})
  role: TopicProvisionRole

  @Column({
    type: 'jsonb',
    nullable: true,
    comment: '이 조문을 보는 조건. 항상 보면 null',
  })
  condition: Record<string, unknown> | null
}
