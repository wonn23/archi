import {Check, Column, Entity, ForeignKey, Index, PrimaryColumn} from 'typeorm'
import {LedgerFragment} from './ledger-fragment.entity'
import {LedgerRule} from './ledger-rule.entity'

@Entity({
  schema: 'ledger',
  name: 'dependency',
  comment:
    '검토 규칙의 특정 버전이 의존하는 조문과 그 근거가 바뀌었는지 확인할 정보를 저장한다.',
})
@Check(
  'dependency_role_check',
  `(role = ANY (ARRAY['직접'::text, '단서'::text, '예외'::text, '별표주석'::text, '위임'::text, '산정'::text, '복수지역'::text]))`,
)
@ForeignKey(() => LedgerRule, ['ruleId'], ['id'], {
  name: 'dependency_rule_id_fkey',
})
@ForeignKey(() => LedgerFragment, ['fragmentId'], ['id'], {
  name: 'dependency_fragment_id_fkey',
})
@Index('by_dependency', ['fragmentId'])
export class LedgerDependency {
  @PrimaryColumn({
    name: 'rule_id',
    type: 'bigint',
    primaryKeyConstraintName: 'dependency_pkey',
    comment: '근거를 사용하는 규칙 버전 ID',
  })
  ruleId: string

  @PrimaryColumn({
    name: 'fragment_id',
    type: 'bigint',
    primaryKeyConstraintName: 'dependency_pkey',
    comment: '해당 판본에서 참조한 조문 조각 ID',
  })
  fragmentId: string

  @PrimaryColumn({
    type: 'text',
    primaryKeyConstraintName: 'dependency_pkey',
    comment: '위임·산정·예외·단서 등 근거의 역할',
  })
  role: string

  @Column({
    name: 'expected_digest',
    type: 'text',
    comment: '규칙을 작성할 때 확인한 조문 내용의 지문',
  })
  expectedDigest: string

  @Column({type: 'text', comment: '조문 안에서 인용한 항·호·별표 행 등의 위치'})
  locator: string
}
