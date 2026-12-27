import {Rule} from '@/legal/rules/entities/rule.entity'
import {Column, Entity, JoinColumn, OneToOne, PrimaryColumn} from 'typeorm'
import type {ZoningDistrict} from '@/regulation-limits/utils/zoning-districts'
import type {
  SetbackBoundary,
  SetbackCondition,
  SetbackMeasuredFrom,
} from '@/setback/utils/rules'

@Entity({
  name: 'setback_rule',
  comment:
    '대지 안의 공지 검토에 필요한 건축선·인접대지경계선별 이격 기준과 예외를 저장한다.',
})
export class SetbackRule {
  @PrimaryColumn({
    type: 'bigint',
    comment: '규칙(rule.id). 지역·시행 기간·출처·검증 상태는 rule에 있다',
  })
  ruleId: string

  @OneToOne(() => Rule, {onDelete: 'CASCADE'})
  @JoinColumn({
    name: 'ruleId',
    foreignKeyConstraintName: 'setback_rule_rule_fk',
  })
  rule: Rule

  @Column({
    length: 16,
    comment: '거리를 재기 시작하는 선(건축선, 인접대지경계선)',
  })
  boundary: SetbackBoundary

  @Column({
    type: 'jsonb',
    comment: '대상 용도(건축법 시행령 별표 1의 이름). 비면 모든 용도',
  })
  uses: string[]

  @Column({type: 'jsonb', comment: '대상에서 빼는 용도'})
  excludedUses: string[]

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
    nullable: true,
    comment: '해당 용도 바닥면적 합계의 하한(㎡, 이상). 없으면 null',
  })
  minFloorAreaSqm: string | null

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
    nullable: true,
    comment: '해당 용도 바닥면적 합계의 상한(㎡, 미만). 없으면 null',
  })
  maxFloorAreaSqm: string | null

  @Column({type: 'jsonb', comment: '적용하는 용도지역. 비면 제한 없음'})
  zones: ZoningDistrict[]

  @Column({type: 'jsonb', comment: '제외하는 용도지역. 비면 제한 없음'})
  excludedZones: ZoningDistrict[]

  @Column({
    type: 'jsonb',
    comment:
      '용도·면적·용도지역 밖의 조건(종류, 이름, 맞으면적용·맞으면제외, 층수). 모두 "그리고"로 본다',
  })
  conditions: SetbackCondition[]

  @Column({
    comment: '"그 밖의 모든 건축물"인지. 다른 행이 하나도 맞지 않을 때만 쓴다',
  })
  isFallback: boolean

  @Column({
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
    comment:
      '띄어야 할 거리(m). 시행령은 조례가 정할 수 있는 범위의 하한. 다른 법을 따르라고만 적었으면 null',
  })
  distanceM: string | null

  @Column({
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
    comment: '조례가 정할 수 있는 범위의 상한(m). 조례는 null',
  })
  maxDistanceM: string | null

  @Column({
    length: 16,
    comment: '거리를 재는 건축물의 위치(건축물각부분, 외벽선, 처마선)',
  })
  measuredFrom: SetbackMeasuredFrom

  @Column({type: 'text', comment: '별표의 대상 칸 원문'})
  facilityText: string

  @Column({type: 'text', comment: '별표의 기준 칸 원문'})
  criteriaText: string

  @Column({
    type: 'jsonb',
    comment: '심의 완화 등 다른 컬럼으로 옮기지 못한 단서',
  })
  notes: string[]
}
