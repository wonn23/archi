import {
  Check,
  Column,
  Entity,
  Exclusion,
  ForeignKey,
  PrimaryGeneratedColumn,
} from 'typeorm'
import {LedgerFragment} from './ledger-fragment.entity'

@Entity({
  schema: 'ledger',
  name: 'effect',
  comment:
    '조문별 법적 유효기간과 시스템에 기록된 기간을 구분해 적용 조건을 관리한다.',
})
@Check(
  'effect_valid_check',
  `((NOT isempty(valid)) AND lower_inc(valid) AND isfinite(lower(valid)) AND (NOT upper_inc(valid)))`,
)
@Check(
  'effect_recorded_check',
  `((NOT isempty(recorded)) AND lower_inc(recorded) AND isfinite(lower(recorded)) AND (NOT upper_inc(recorded)))`,
)
@Exclusion(
  'effect_unit_id_branch_valid_recorded_excl',
  `USING gist (unit_id WITH =, branch WITH =, valid WITH &&, recorded WITH &&) WHERE ((state = '승인'::text))`,
)
@ForeignKey(() => LedgerFragment, ['fragmentId', 'unitId'], ['id', 'unitId'], {
  name: 'effect_fragment_id_unit_id_fkey',
  onDelete: 'RESTRICT',
})
export class LedgerEffect {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    primaryKeyConstraintName: 'effect_pkey',
    generatedIdentity: 'ALWAYS',
    comment: '효력 기록 ID',
  })
  id: string

  @Column({
    name: 'fragment_id',
    type: 'bigint',
    comment: '효력을 검토할 특정 판본의 조문 조각 ID',
  })
  fragmentId: string

  @Column({
    name: 'unit_id',
    type: 'bigint',
    comment: '판본 사이에서 조문을 추적하는 단위 ID',
  })
  unitId: string

  @Column({type: 'text', comment: '조건별 효력 기록을 구분하는 분기'})
  branch: string

  @Column({
    type: 'daterange',
    comment: '조문이 유효한 날짜 범위. 시작일은 포함하고 종료일은 제외한다',
  })
  valid: string

  @Column({
    type: 'tstzrange',
    comment:
      '시스템이 효력 정보를 기록한 시간 범위. 시작 시각은 포함하고 종료 시각은 제외한다',
  })
  recorded: string

  @Column({type: 'jsonb', comment: '적용 대상과 예외를 구분하는 조건'})
  predicate: unknown

  @Column({type: 'text', comment: '효력 정보의 검토 상태'})
  state: string
}
