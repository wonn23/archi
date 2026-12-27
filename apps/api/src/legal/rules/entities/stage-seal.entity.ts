import {Column, Entity, ForeignKey, PrimaryColumn} from 'typeorm'
import {LedgerRule} from '@/legal/ledger/entities/ledger-rule.entity'

@Entity({
  schema: 'stage',
  name: 'seal',
  comment:
    '검증한 규칙과 근거의 지문을 고정해 이후 내용 변경을 감지한다. 검수 승인과 구분한다.',
})
@ForeignKey(() => LedgerRule, ['ruleId'], ['id'], {name: 'seal_rule_id_fkey'})
export class StageSeal {
  @PrimaryColumn({
    name: 'rule_id',
    type: 'bigint',
    primaryKeyConstraintName: 'seal_pkey',
    comment: '내용을 고정한 ledger.rule 버전 ID',
  })
  ruleId: string

  @Column({type: 'text', comment: '규칙과 근거를 묶어 계산한 대조용 지문'})
  digest: string
}
