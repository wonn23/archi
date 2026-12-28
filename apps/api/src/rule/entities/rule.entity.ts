import {Provision} from '@/law/entities/provision.entity'
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {RuleSet} from './rule-set.entity'

/** 조건 하나. any는 하나라도 맞으면, not은 안의 조건이 맞지 않으면 맞는 것으로 본다. 묶음 안에 묶음을 넣을 수 있다 */
export type RuleCondition =
  | {field: string; op: string; value: unknown}
  | {all: RuleCondition[]}
  | {any: RuleCondition[]}
  | {not: RuleCondition}

export interface RuleConditions {
  all: RuleCondition[]
  otherwise: boolean
}

export interface RuleResult {
  metric: string
  [key: string]: unknown
}

@Entity({
  name: 'rule',
  comment:
    '계산에 쓰는 규칙 한 줄. 조건과 값을 담는다. 종류마다 모양이 달라 jsonb에 두고 백엔드가 저장 전에 검사한다.',
})
@Unique('rule_uq', ['ruleSetId', 'provisionId', 'itemKey'])
export class Rule {
  @PrimaryGeneratedColumn('identity', {type: 'bigint', comment: '내부 번호'})
  id: string

  @Column({type: 'bigint', comment: '어느 묶음의 규칙인지(rule_set.id)'})
  ruleSetId: string

  @ManyToOne(() => RuleSet, {onDelete: 'CASCADE', nullable: false})
  @JoinColumn()
  ruleSet: RuleSet

  @Column({
    type: 'text',
    comment: '조문이나 별표 안의 위치(예: 제1호다목-1)',
  })
  itemKey: string

  @Column({
    type: 'bigint',
    comment:
      '값이 적힌 조문의 자리(provision.id). 결과 화면에 근거를 줄마다 보여 준다',
  })
  provisionId: string

  @ManyToOne(() => Provision, {onDelete: 'RESTRICT', nullable: false})
  @JoinColumn()
  provision: Provision

  @Column({
    type: 'jsonb',
    comment:
      '적용 조건({all: [{field, op, value}], otherwise}). all은 모두 맞아야 한다. all 안에는 {any: […]}(하나라도 맞음), {not: …}(맞지 않음)도 넣는다. otherwise는 "그 밖의 모든 건축물"처럼 metric이 같은 다른 줄이 안 맞을 때만 쓰는 줄인지',
  })
  conditions: RuleConditions

  @Column({
    type: 'jsonb',
    comment:
      '적용할 값({metric, …}). metric은 값의 종류(예: 건축선거리). 두 가지로 읽히는 조문은 cases: [{label, …}]에 둘 다 넣는다',
  })
  result: RuleResult

  @Column({type: 'text', comment: '원문 발췌. 사람이 대조할 때 쓴다'})
  quote: string
}
