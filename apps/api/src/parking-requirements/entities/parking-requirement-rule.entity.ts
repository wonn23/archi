import {Rule} from '@/legal/rules/entities/rule.entity'
import {Column, Entity, JoinColumn, OneToOne, PrimaryColumn} from 'typeorm'
import type {
  ParkingFormula,
  ParkingRegion,
  ReviewCondition,
} from '@/parking-requirements/utils/rules'

@Entity({
  name: 'parking_requirement_rule',
  comment: '부설주차장 설치 기준을 관할·시설 용도·면적 조건별로 저장한다.',
})
export class ParkingRequirementRule {
  @PrimaryColumn({
    type: 'bigint',
    comment: '규칙(rule.id). 지역·시행 기간·출처·검증 상태는 rule에 있다',
  })
  ruleId: string

  @OneToOne(() => Rule, {onDelete: 'CASCADE'})
  @JoinColumn({
    name: 'ruleId',
    foreignKeyConstraintName: 'parking_requirement_rule_rule_fk',
  })
  rule: Rule

  @Column({
    length: 8,
    comment: '조례가 기준을 나누는 구역(전체, 동지역, 읍면지역)',
  })
  region: ParkingRegion

  @Column({
    type: 'jsonb',
    comment: '적용 용도(건축법 시행령 별표 1의 분류 이름)',
  })
  uses: string[]

  @Column({type: 'jsonb', comment: '적용 용도 가운데 이 호에서 빼는 용도'})
  excludedUses: string[]

  @Column({
    type: 'jsonb',
    comment:
      '계산 방법(면적구간·면제·별도기준). 수치는 10진 문자열이나 분수 문자열("2000/150")',
  })
  formula: ParkingFormula

  @Column({type: 'jsonb', comment: '맞으면 확인필요로 두는 예외 조건과 사유'})
  reviewConditions: ReviewCondition[]

  @Column({
    type: 'jsonb',
    comment: '조례가 설치대상으로 정한 관리지역(주차장법 제19조제1항)',
  })
  managementZones: string[]

  @Column({type: 'text', comment: '별표의 시설물 칸 원문'})
  facilityText: string

  @Column({type: 'text', comment: '별표의 설치기준 칸 원문'})
  criteriaText: string
}
