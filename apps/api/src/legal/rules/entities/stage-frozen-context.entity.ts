import {Check, Column, Entity, ForeignKey, PrimaryColumn} from 'typeorm'
import {SearchGeneration} from '@/legal/search/entities/search-generation.entity'
import {StageSeal} from './stage-seal.entity'
import {StageVerifiedInput} from './stage-verified-input.entity'

@Entity({
  schema: 'stage',
  name: 'frozen_context',
  comment:
    '규칙 버전을 고정할 때의 검색 세대·검토 목록·개정 정보를 보존해 이후 변경을 판별한다.',
})
@Check(
  'frozen_context_changes_check',
  `(jsonb_typeof(changes) = 'array'::text)`,
)
@ForeignKey(() => StageSeal, ['ruleId'], ['ruleId'], {
  name: 'frozen_context_rule_id_fkey',
})
@ForeignKey(() => StageVerifiedInput, ['sourceId'], ['id'], {
  name: 'frozen_context_source_id_fkey',
})
@ForeignKey(() => StageSeal, ['previousId'], ['ruleId'], {
  name: 'frozen_context_previous_id_fkey',
})
@ForeignKey(() => SearchGeneration, ['generation'], ['id'], {
  name: 'frozen_context_generation_fkey',
})
export class StageFrozenContext {
  @PrimaryColumn({
    name: 'rule_id',
    type: 'bigint',
    primaryKeyConstraintName: 'frozen_context_pkey',
    comment: '검증 시점의 조건을 고정한 규칙 버전 ID',
  })
  ruleId: string

  @Column({
    name: 'source_id',
    type: 'bigint',
    comment: '검증한 stage.verified_input의 원천 행 ID',
  })
  sourceId: string

  @Column({
    name: 'previous_id',
    type: 'bigint',
    comment: '고정 직전에 사용한 규칙 버전 ID',
  })
  previousId: string

  @Column({type: 'bigint', comment: '검증할 때 참조한 검색 색인 세대 ID'})
  generation: string

  @Column({
    name: 'catalog_hash',
    type: 'text',
    comment: '고정 당시 검토 목록의 지문',
  })
  catalogHash: string

  @Column({type: 'jsonb', comment: '검증에 반영된 법규 변경 정보'})
  changes: unknown

  @Column({
    name: 'recorded_at',
    type: 'timestamptz',
    default: () => 'clock_timestamp()',
    comment: '검증 기준을 고정한 시각',
  })
  recordedAt: Date
}
