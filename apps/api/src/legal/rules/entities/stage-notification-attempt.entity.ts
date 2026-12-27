import {Check, Column, Entity, ForeignKey, Index, PrimaryColumn} from 'typeorm'
import {StagePublication} from './stage-publication.entity'

@Entity({
  schema: 'stage',
  name: 'notification_attempt',
  comment:
    '검색 세대 게시 또는 복귀에 따른 알림 요청을 기록해 중복 성공을 방지한다.',
})
@Check(
  'notification_attempt_request_key_check',
  `(btrim(request_key) <> ''::text)`,
)
@ForeignKey(() => StagePublication, ['operation'], ['operation'], {
  name: 'notification_attempt_operation_fkey',
})
@Index('notification_once', ['operation'], {unique: true, where: 'succeeded'})
export class StageNotificationAttempt {
  @PrimaryColumn({
    type: 'text',
    primaryKeyConstraintName: 'notification_attempt_pkey',
    comment: '알림을 발생시킨 stage.publication 작업 키',
  })
  operation: string

  @PrimaryColumn({
    name: 'request_key',
    type: 'text',
    primaryKeyConstraintName: 'notification_attempt_pkey',
    comment: '같은 작업 안에서 개별 알림 요청을 구분하는 키',
  })
  requestKey: string

  @Column({type: 'boolean', comment: '이번 알림 요청의 성공 여부'})
  succeeded: boolean

  @Column({
    type: 'timestamptz',
    default: () => 'clock_timestamp()',
    comment: '알림 요청을 시도한 시각',
  })
  attempted: Date
}
