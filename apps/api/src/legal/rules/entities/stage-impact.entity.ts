import {Check, Column, Entity, ForeignKey, PrimaryColumn, Unique} from 'typeorm'
import {LedgerHold} from '@/legal/ledger/entities/ledger-hold.entity'
import {StageLegalChange} from './stage-legal-change.entity'

@Entity({
  schema: 'stage',
  name: 'impact',
  comment: '법규 개정으로 검토가 보류된 관할과 적용 날짜 범위를 연결한다.',
})
@Check('impact_valid_check', `(NOT isempty(valid))`)
@Unique('impact_hold_id_key', ['holdId'])
@ForeignKey(() => StageLegalChange, ['changeKey'], ['changeKey'], {
  name: 'impact_change_key_fkey',
})
@ForeignKey(() => LedgerHold, ['holdId'], ['id'], {name: 'impact_hold_id_fkey'})
export class StageImpact {
  @PrimaryColumn({
    name: 'change_key',
    type: 'text',
    primaryKeyConstraintName: 'impact_pkey',
    comment: '영향을 발생시킨 stage.legal_change의 변경 키',
  })
  changeKey: string

  @Column({
    name: 'hold_id',
    type: 'bigint',
    comment: '개정에 따라 생성된 ledger.hold 보류 ID',
  })
  holdId: string

  @Column({type: 'text', comment: '개정 영향이 미치는 관할'})
  area: string

  @Column({
    type: 'daterange',
    comment: '해당 개정의 영향을 검토해야 하는 날짜 범위',
  })
  valid: string
}
