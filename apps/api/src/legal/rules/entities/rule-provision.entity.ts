import {LegalProvision} from '@/legal/document/entities/legal-provision.entity'
import {LegalSource} from '@/legal/document/entities/legal-source.entity'
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {Rule} from './rule.entity'

export type RuleProvisionRole =
  '직접' | '위임' | '예외' | '단서' | '산정' | '별표주석' | '복수지역'

@Entity({
  name: 'rule_provision',
  comment:
    '규칙의 근거 조문. 법과 위치로 이어 개정을 추적하고, 확인한 그 버전의 조문과 해시도 남긴다.',
})
@Unique('rule_provision_uq', ['ruleId', 'legalSourceId', 'path', 'role'])
@Index('rule_provision_source_idx', ['legalSourceId', 'path'])
export class RuleProvision {
  @PrimaryGeneratedColumn({type: 'bigint', comment: '규칙과 근거 연결의 ID'})
  id: string

  @Column({type: 'bigint', comment: '규칙(rule.id)'})
  ruleId: string

  @ManyToOne(() => Rule, ({provisions}) => provisions, {onDelete: 'CASCADE'})
  @JoinColumn({
    name: 'ruleId',
    foreignKeyConstraintName: 'rule_provision_rule_fk',
  })
  rule: Rule

  @Column({type: 'bigint', comment: '근거 법(legal_source.id)'})
  legalSourceId: string

  @ManyToOne(() => LegalSource, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'legalSourceId',
    foreignKeyConstraintName: 'rule_provision_source_fk',
  })
  legalSource: LegalSource

  @Column({
    length: 64,
    comment: '근거 조문의 위치. legal_provision.path와 같은 표기',
  })
  path: string

  @Column({
    length: 8,
    comment:
      '근거의 역할(직접: 수치가 적힌 조문, 위임, 예외, 단서, 산정: 면적 산정 방법, 별표주석, 복수지역)',
  })
  role: RuleProvisionRole

  @Index('rule_provision_provision_idx')
  @Column({
    type: 'bigint',
    nullable: true,
    comment:
      '수치를 확인한 그 버전의 조문(legal_provision.id). 본문을 아직 저장하지 않았으면 null',
  })
  provisionId: string | null

  @ManyToOne(() => LegalProvision, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'provisionId',
    foreignKeyConstraintName: 'rule_provision_provision_fk',
  })
  provision: LegalProvision | null

  @Column({
    type: 'varchar',
    length: 64,
    nullable: true,
    comment:
      '확인할 때의 legal_provision.contentHash. 시행 중인 조문과 다르면 규칙을 다시 확인한다. provisionId가 null이면 null',
  })
  confirmedHash: string | null
}
