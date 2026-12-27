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
  name: 'hold',
  comment:
    '개정이나 근거 미확인으로 판정을 보류한 범위와 해제 이력을 관리한다.',
})
@Check('hold_check', `((cleared IS NULL) OR (cleared > opened))`)
@Check('hold_check1', `((scope <> '전체'::text) OR (topic_id IS NULL))`)
@Unique('hold_scope_epoch_key', ['scope', 'epoch'])
@ForeignKey(() => LedgerTopic, ['topicId'], ['id'], {
  name: 'hold_topic_id_fkey',
  onDelete: 'RESTRICT',
})
@Index('hold_open', ['scope', 'epoch'], {where: '(cleared IS NULL)'})
export class LedgerHold {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    primaryKeyConstraintName: 'hold_pkey',
    generatedIdentity: 'ALWAYS',
    comment: '보류 기록 ID',
  })
  id: string

  @Column({
    name: 'change_key',
    type: 'text',
    comment: '보류를 발생시킨 변경 식별자',
  })
  changeKey: string

  @Column({type: 'text', comment: '보류가 적용되는 자료 또는 업무 범위'})
  scope: string

  @Column({
    name: 'topic_id',
    type: 'bigint',
    nullable: true,
    comment: '보류 대상 검토 항목 ID',
  })
  topicId: string | null

  @Column({type: 'bigint', comment: '같은 범위에서 보류 상태가 변경된 차수'})
  epoch: string

  @Column({type: 'timestamptz', comment: '보류를 시작한 시각'})
  opened: Date

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '보류 해제 시각. 값이 없으면 아직 보류 중이다',
  })
  cleared: Date | null

  @Column({type: 'text', comment: '자동 적용 또는 비교를 중지한 이유'})
  reason: string
}
