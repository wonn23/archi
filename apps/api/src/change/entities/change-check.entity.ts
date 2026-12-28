import {LawVersionProvision} from '@/law/entities/law-version-provision.entity'
import {Provision} from '@/law/entities/provision.entity'
import {RuleSet} from '@/rule/entities/rule-set.entity'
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

export enum ChangeCheckStatus {
  대기 = '대기',
  영향없음 = '영향없음',
  교체함 = '교체함',
}

export type ChangeCheckReason =
  '신설' | '변경' | '삭제' | '연결끊김' | '병합확인' | '시행일확인'

@Entity({
  name: 'change_check',
  comment:
    '개정 때문에 사람이 다시 확인할 일. 무엇이 왜 걸렸는지, 누가 언제 어떻게 처리했는지 남긴다.',
})
@Index('change_check_rule_set_uq', ['targetRuleSetId', 'causeId', 'reason'], {
  unique: true,
  where: `"targetRuleSetId" IS NOT NULL AND "status" = '대기'`,
})
@Index(
  'change_check_provision_uq',
  ['targetProvisionId', 'causeId', 'reason'],
  {
    unique: true,
    where: `"targetProvisionId" IS NOT NULL AND "status" = '대기'`,
  },
)
@Index('change_check_rule_set_ix', ['targetRuleSetId'])
@Index('change_check_cause_ix', ['causeId'])
@Check(
  'change_check_target_ck',
  `("targetRuleSetId" IS NULL) <> ("targetProvisionId" IS NULL)`,
)
@Check('change_check_status_ck', `"status" IN ('대기', '영향없음', '교체함')`)
export class ChangeCheck {
  @PrimaryGeneratedColumn('identity', {type: 'bigint', comment: '내부 번호'})
  id: string

  @Column({
    type: 'bigint',
    comment:
      '원인(law_version_provision.id). 어느 시행본에서 어느 자리가 바뀌었는지',
  })
  causeId: string

  @ManyToOne(() => LawVersionProvision, {onDelete: 'RESTRICT', nullable: false})
  @JoinColumn({name: 'causeId'})
  cause: LawVersionProvision

  @Column({
    type: 'bigint',
    nullable: true,
    comment:
      '다시 확인할 규칙 묶음(rule_set.id). targetProvisionId와 둘 중 하나만 채운다',
  })
  targetRuleSetId: string | null

  @ManyToOne(() => RuleSet, {onDelete: 'CASCADE', nullable: true})
  @JoinColumn({name: 'targetRuleSetId'})
  targetRuleSet: RuleSet | null

  @Column({
    type: 'bigint',
    nullable: true,
    comment:
      '규칙이 없는 자리일 때 다시 확인할 조문(provision.id). targetRuleSetId와 둘 중 하나만 채운다',
  })
  targetProvisionId: string | null

  @ManyToOne(() => Provision, {onDelete: 'CASCADE', nullable: true})
  @JoinColumn({name: 'targetProvisionId'})
  targetProvision: Provision | null

  @Column({
    type: 'text',
    comment: '확인할 이유(신설, 변경, 삭제, 연결끊김, 병합확인, 시행일확인)',
  })
  reason: ChangeCheckReason

  @Column({
    type: 'text',
    default: ChangeCheckStatus.대기,
    comment:
      '처리 상태(대기, 영향없음: 이 묶음을 계속 써도 됨, 교체함: 원인의 시행일부터 이 묶음을 쓰지 않음)',
  })
  status: ChangeCheckStatus

  @Column({
    type: 'text',
    nullable: true,
    comment: '확인한 사람의 메모. 없으면 null',
  })
  note: string | null

  @Column({
    type: 'text',
    nullable: true,
    comment: '처리한 사람. 처리 전이면 null',
  })
  doneBy: string | null

  @CreateDateColumn({type: 'timestamptz', comment: '찾은 시각'})
  createdAt: Date

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '처리한 시각. 처리 전이면 null',
  })
  doneAt: Date | null
}
