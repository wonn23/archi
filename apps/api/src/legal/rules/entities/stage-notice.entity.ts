import {Check, Column, Entity, ForeignKey, PrimaryColumn} from 'typeorm'
import {StageLegalChange} from './stage-legal-change.entity'

@Entity({
  schema: 'stage',
  name: 'notice',
  comment: '개정 건별로 알림 처리 상태를 관리한다.',
})
@Check(
  'notice_state_check',
  `(state = ANY (ARRAY['기발송'::text, '차단'::text]))`,
)
@ForeignKey(() => StageLegalChange, ['changeKey'], ['changeKey'], {
  name: 'notice_change_key_fkey',
})
export class StageNotice {
  @PrimaryColumn({
    name: 'change_key',
    type: 'text',
    primaryKeyConstraintName: 'notice_pkey',
    comment: '알림의 대상이 된 stage.legal_change 변경 키',
  })
  changeKey: string

  @Column({
    type: 'text',
    comment: '이미 알린 변경이면 기발송, 알림을 제한했으면 차단',
  })
  state: string
}
