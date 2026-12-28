import {ProvisionText} from '@/law/entities/provision-text.entity'
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {RuleSet} from './rule-set.entity'

export type RuleSetBasisRole = '수치' | '상위법'

@Entity({
  name: 'rule_set_basis',
  comment:
    '규칙 묶음을 확인할 때 대조한 조문의 글. 기준일의 글이 여기에 있으면 확정, 없으면 확인필요가 되어 개정 때 옛 규칙이 저절로 멈춘다.',
})
@Unique('rule_set_basis_uq', ['ruleSetId', 'textId'])
@Index('rule_set_basis_text_ix', ['textId'])
export class RuleSetBasis {
  @PrimaryGeneratedColumn('identity', {type: 'bigint', comment: '내부 번호'})
  id: string

  @Column({type: 'bigint', comment: '어느 묶음의 근거인지(rule_set.id)'})
  ruleSetId: string

  @ManyToOne(() => RuleSet, {onDelete: 'CASCADE', nullable: false})
  @JoinColumn({name: 'ruleSetId'})
  ruleSet: RuleSet

  @Column({
    type: 'bigint',
    comment:
      '대조한 글(provision_text.id). 개정된 글을 보고 규칙이 그대로라고 확인하면 새 글을 한 행 더한다',
  })
  textId: string

  @ManyToOne(() => ProvisionText, {onDelete: 'RESTRICT', nullable: false})
  @JoinColumn({name: 'textId'})
  text: ProvisionText

  @Column({
    type: 'text',
    comment: '근거의 역할(수치: 값이 적힌 조문, 상위법: 위임한 조문)',
  })
  role: RuleSetBasisRole

  @Column({
    type: 'text',
    nullable: true,
    comment: '이 글과 규칙을 대조한 사람. 대조 전이면 null',
  })
  checkedBy: string | null

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '대조한 시각. null이면 아직 확정에 쓰지 않는다',
  })
  checkedAt: Date | null
}
