import {Rule} from '@/legal/rules/entities/rule.entity'
import {Column, Entity, JoinColumn, OneToOne, PrimaryColumn} from 'typeorm'
import type {
  ClauseCondition,
  ClauseEffect,
  ClauseKind,
  ClauseObligation,
  ClauseScope,
} from '@/regulation-limits/seed/building-ordinances/clause'

@Entity({
  name: 'building_ordinance_clause',
  comment:
    '지자체 건축 조례의 일조·높이·이격 관련 조항을 적용 조건과 예외별로 저장한다.',
})
export class BuildingOrdinanceClause {
  @PrimaryColumn({
    type: 'bigint',
    comment: '규칙(rule.id). 지역·시행 기간·출처·검증 상태는 rule에 있다',
  })
  ruleId: string

  @OneToOne(() => Rule, {onDelete: 'CASCADE'})
  @JoinColumn({
    name: 'ruleId',
    foreignKeyConstraintName: 'building_ordinance_clause_rule_fk',
  })
  rule: Rule

  @Column({
    length: 16,
    comment:
      '레코드 종류(한도, 조건부한도: 조건이 맞을 때 한도 대신 쓰는 다른 한도, 적용제외, 적용대상, 위임: 다른 계획에 맡김, 절차, 미구조화: 값을 읽지 못한 조문)',
  })
  kind: ClauseKind

  @Column({
    length: 48,
    comment:
      '제한 항목(정북일조이격, 채광창이격, 인동거리, 최고층수, 최고높이, 최저층수, 최저높이, 맞벽층수, 가로구역최고높이, 채광높이비율, 높이완화)',
  })
  metric: string

  @Column({
    type: 'jsonb',
    comment:
      '위임한 상위 조문(예: ["건축법 제61조제1항", "건축법 시행령 제86조제1항"]). 조 번호가 시·군마다 달라 이것으로 항의 종류를 가린다',
  })
  delegatedBy: string[]

  @Column({
    comment: '2026-11-10 삭제된 건축법 시행령 제86조제1항을 인용하는지',
  })
  citesRepealedProvision: boolean

  @Column({
    type: 'jsonb',
    nullable: true,
    comment:
      '적용 대상(용도지역·건축물 용도 등). null이면 상위 법령의 대상 그대로',
  })
  scope: ClauseScope | null

  @Column({
    type: 'jsonb',
    nullable: true,
    comment:
      '적용 조건식(all·any·not·fact·manual). 엔진은 참·거짓·미정으로 평가하고 manual은 미정(검토필요)으로 본다. null이면 조건 없음',
  })
  condition: ClauseCondition | null

  @Column({
    type: 'jsonb',
    nullable: true,
    comment:
      '효과(예: {"tiers": [...]}, {"minDistanceM": "2"}). 수치는 10진 문자열, 비율은 분수 문자열("1/2")',
  })
  effect: ClauseEffect | null

  @Column({
    length: 8,
    comment:
      '의무 정도(필수: 하여야 한다·적용하지 아니한다, 재량: 할 수 있다·적용하지 아니할 수 있다). 재량 면제는 자동으로 적용하지 않고 검토필요로 둔다',
  })
  obligation: ClauseObligation

  @Column({type: 'text', nullable: true, comment: '비고(읽을 때 남긴 말)'})
  note: string | null
}
