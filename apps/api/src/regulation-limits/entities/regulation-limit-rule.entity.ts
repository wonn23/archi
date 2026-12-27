import type {RegulationLimitMetric, RegulationLimitProviso} from '@archi/types'
import {Rule} from '@/legal/rules/entities/rule.entity'
import {Column, Entity, JoinColumn, OneToOne, PrimaryColumn} from 'typeorm'
import type {RuleConditionFlag} from '../utils/rules'

@Entity({
  name: 'regulation_limit_rule',
  comment:
    '용도지역별 건폐율·용적률 일반 상한과 위임 범위, 적용 조건 및 근거를 저장한다.',
})
export class RegulationLimitRule {
  @PrimaryColumn({
    type: 'bigint',
    comment: '규칙(rule.id). 지역·시행 기간·출처·검증 상태는 rule에 있다',
  })
  ruleId: string

  @OneToOne(() => Rule, {onDelete: 'CASCADE'})
  @JoinColumn({
    name: 'ruleId',
    foreignKeyConstraintName: 'regulation_limit_rule_rule_fk',
  })
  rule: Rule

  @Column({
    length: 32,
    collation: 'C',
    comment: '한도 종류(건폐율, 용적률)',
  })
  metric: RegulationLimitMetric

  @Column({
    length: 32,
    collation: 'C',
    comment: '용도지역명(브이월드·토지이음 표기)',
  })
  zoningDistrict: string

  @Column({
    type: 'decimal',
    precision: 7,
    scale: 3,
    comment: '해당 용도지역의 일반 상한 비율(%). 예를 들어 60은 60%를 뜻한다',
  })
  maxPercent: string

  @Column({
    type: 'decimal',
    precision: 7,
    scale: 3,
    nullable: true,
    comment:
      '조례에 위임한 범위의 하한(%). 영 제85조의 “이상”에 해당하며 값이 없으면 하한 미기록',
  })
  minPercent: string | null

  @Column({
    type: 'varchar',
    length: 64,
    nullable: true,
    comment: '규칙이 적용되는 조건 구분. null이면 조건 없음',
  })
  conditionFlag: RuleConditionFlag | null

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: '적용 조건 설명',
  })
  conditionNote: string | null

  @Column({
    type: 'jsonb',
    default: [],
    comment:
      '안내로만 보여 주는 단서 목록([{kind: 종류(한도변경, 적용제외), condition: 조건, maxPercent: 그때의 상한(%), sourceText: 단서 원문}]). 한도 계산과 산출 상태에는 쓰지 않는다',
  })
  provisos: RegulationLimitProviso[]
}
