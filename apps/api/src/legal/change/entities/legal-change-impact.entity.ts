import {LegalSource} from '@/legal/document/entities/legal-source.entity'
import {Rule} from '@/legal/rules/entities/rule.entity'
import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import {LegalChange} from './legal-change.entity'

export type LegalChangeImpactStatus = '확인대기' | '영향없음' | '반영함'

/** 바뀐 조문에서 영향을 받는 대상까지 거친 법 하나 */
export interface ImpactStep {
  /** legal_source.id */
  legalSourceId: string
  /** 조문 위치. 법 전체면 빈 문자열 */
  path: string
}

@Entity({
  name: 'legal_change_impact',
  comment:
    '개정 하나 때문에 다시 확인해야 하는 규칙이나 법을 한 행씩 두고, 사람이 확인할 때까지 남긴다.',
})
@Check(
  'legal_change_impact_target_ck',
  `(num_nonnulls("ruleId", "dependentSourceId") = 1)`,
)
@Index('legal_change_impact_pending_rule_idx', ['ruleId'], {
  where: `((status)::text = '확인대기'::text)`,
})
export class LegalChangeImpact {
  @PrimaryGeneratedColumn({type: 'bigint', comment: '영향 하나의 ID'})
  id: string

  @Index('legal_change_impact_change_idx')
  @Column({type: 'bigint', comment: '원인이 된 개정(legal_change.id)'})
  changeId: string

  @ManyToOne(() => LegalChange, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'changeId',
    foreignKeyConstraintName: 'legal_change_impact_change_fk',
  })
  change: LegalChange

  @Column({
    type: 'bigint',
    nullable: true,
    comment: '다시 확인할 규칙(rule.id). 대상이 법이면 null',
  })
  ruleId: string | null

  @ManyToOne(() => Rule, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'ruleId',
    foreignKeyConstraintName: 'legal_change_impact_rule_fk',
  })
  rule: Rule | null

  @Column({
    type: 'bigint',
    nullable: true,
    comment: '다시 확인할 법(legal_source.id). 대상이 규칙이면 null',
  })
  dependentSourceId: string | null

  @ManyToOne(() => LegalSource, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'dependentSourceId',
    foreignKeyConstraintName: 'legal_change_impact_dependent_source_fk',
  })
  dependentSource: LegalSource | null

  @Column({
    length: 64,
    default: '',
    comment: '다시 확인할 조문의 위치. 규칙이거나 법 전체면 빈 문자열',
  })
  dependentPath: string

  @Column({
    type: 'jsonb',
    comment:
      '바뀐 조문에서 대상까지 거친 법과 조문([{legalSourceId, path}]). 하나뿐이면 규칙의 직접 근거가 바뀐 것이다',
  })
  route: ImpactStep[]

  @Column({
    length: 8,
    default: '확인대기',
    comment: '처리 상태(확인대기, 영향없음, 반영함)',
  })
  status: LegalChangeImpactStatus

  @Column({
    type: 'text',
    nullable: true,
    comment: '확인한 사람이 남긴 말. 없으면 null',
  })
  note: string | null

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '확인을 끝낸 일시. 확인대기면 null',
  })
  resolvedAt: Date | null

  @CreateDateColumn({
    type: 'timestamptz',
    comment: '해당 기록을 DB에 처음 저장한 시각',
  })
  createdAt: Date
}
