import {Column, Entity, ForeignKey, Index, PrimaryColumn, Unique} from 'typeorm'
import {StageFrozenContext} from './stage-frozen-context.entity'
import {StageSeal} from './stage-seal.entity'
import {StageVerifiedInput} from './stage-verified-input.entity'

@Entity({
  schema: 'stage',
  name: 'activation',
  comment:
    '검증한 원천 규칙에 대해 어느 규칙 버전이 이전 버전을 대체했는지 기록한다. 법적 승인과 구분한다.',
})
@Unique('activation_previous_id_key', ['previousId'])
@ForeignKey(() => StageFrozenContext, ['ruleId'], ['ruleId'], {
  name: 'activation_rule_id_fkey',
})
@ForeignKey(() => StageSeal, ['previousId'], ['ruleId'], {
  name: 'activation_previous_id_fkey',
})
@ForeignKey(() => StageVerifiedInput, ['sourceId'], ['id'], {
  name: 'activation_source_id_fkey',
})
@Index('activation_by_source', ['sourceId'])
export class StageActivation {
  @PrimaryColumn({
    name: 'rule_id',
    type: 'bigint',
    primaryKeyConstraintName: 'activation_pkey',
    comment: '새로 연결한 규칙 버전 ID',
  })
  ruleId: string

  @Column({
    name: 'previous_id',
    type: 'bigint',
    comment: '직전에 연결되어 있던 규칙 버전 ID',
  })
  previousId: string

  @Column({
    name: 'source_id',
    type: 'bigint',
    comment: '전환 대상인 stage.verified_input의 원천 행 ID',
  })
  sourceId: string
}
