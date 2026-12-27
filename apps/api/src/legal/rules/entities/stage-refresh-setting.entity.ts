import {Check, Column, Entity, PrimaryColumn} from 'typeorm'

@Entity({
  schema: 'stage',
  name: 'refresh_setting',
  comment: '자료 자동 갱신의 실행 여부와 예약 일정을 한 행으로 관리한다.',
})
@Check('refresh_setting_singleton_check', `singleton`)
export class StageRefreshSetting {
  @PrimaryColumn({
    type: 'boolean',
    primaryKeyConstraintName: 'refresh_setting_pkey',
    default: true,
    comment: '설정이 한 행만 존재하도록 참으로 고정한 키',
  })
  singleton: boolean

  @Column({type: 'boolean', comment: '자동 갱신 사용 여부'})
  enabled: boolean

  @Column({
    type: 'text',
    nullable: true,
    comment: '자동 갱신의 실행 일정. 미설정이면 비어 있다',
  })
  schedule: string | null
}
