import {Rule} from '@/legal/rules/entities/rule.entity'
import {Column, Entity, JoinColumn, OneToOne, PrimaryColumn} from 'typeorm'
import type {
  OpenSpaceAreaBase,
  OpenSpaceInstallation,
  OpenSpaceLandscaping,
  OpenSpaceRatio,
  OpenSpaceRelaxation,
  OpenSpaceTarget,
} from '@/open-space/utils/rules'

@Entity({
  name: 'open_space_rule',
  comment:
    '공개공지 설치 대상과 기준 면적·확보 비율·완화 조건을 법령 및 조례 항목별로 저장한다.',
})
export class OpenSpaceRule {
  @PrimaryColumn({
    type: 'bigint',
    comment: '규칙(rule.id). 지역·시행 기간·출처·검증 상태는 rule에 있다',
  })
  ruleId: string

  @OneToOne(() => Rule, {onDelete: 'CASCADE'})
  @JoinColumn({
    name: 'ruleId',
    foreignKeyConstraintName: 'open_space_rule_rule_fk',
  })
  rule: Rule

  @Column({
    type: 'jsonb',
    comment:
      '설치 대상 용도(건축법 시행령 별표 1의 이름)와 최소 바닥면적(㎡, 10진 문자열)',
  })
  targets: OpenSpaceTarget[]

  @Column({
    length: 16,
    comment: '규모와 비율을 정하는 기준 면적(용도별바닥면적, 연면적합계)',
  })
  areaBase: OpenSpaceAreaBase

  @Column({
    type: 'jsonb',
    nullable: true,
    comment:
      '대지면적에 대한 의무 비율(단일·면적구간·용도별, %, 10진 문자열). 법률·시행령은 null',
  })
  ratio: OpenSpaceRatio | null

  @Column({
    type: 'jsonb',
    nullable: true,
    comment:
      '설치 기준(최대 개소 수, 1개소 최소 면적, 최소 폭, 필로티 유효높이). 조례에 없으면 null',
  })
  installation: OpenSpaceInstallation | null

  @Column({
    type: 'jsonb',
    nullable: true,
    comment: '완화 산식 종류·상한 배수와 원문. 완화 규정이 없으면 null',
  })
  relaxation: OpenSpaceRelaxation | null

  @Column({
    length: 16,
    comment: '조경면적 산입(가능, 불가, 조건부, 규정없음)',
  })
  landscapingIncluded: OpenSpaceLandscaping

  @Column({
    type: 'jsonb',
    comment: '다른 컬럼으로 옮기지 못한 산입 기준·예외의 요약',
  })
  notes: string[]
}
