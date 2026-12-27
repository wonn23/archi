import type {
  RegulationAuthorityLevel,
  RegulationLimitMetric,
  RegulationLimitProviso,
  RegulationRuleVerificationStatus,
} from '@archi/types'
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import {LegalProvision} from '@/legal/document/entities/legal-provision.entity'
import type {RuleConditionFlag} from '../utils/rules'

@Entity({
  name: 'regulation_limit_rule',
  schema: 'stage',
})
@Index(
  'regulation_limit_rule_version_uq',
  [
    'metric',
    'zoningDistrict',
    'authorityLevel',
    'jurisdiction',
    'effectiveFrom',
  ],
  {unique: true},
)
export class RegulationLimitRule {
  @PrimaryGeneratedColumn({type: 'bigint'})
  id: string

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
    length: 16,
    collation: 'C',
    comment: '규칙을 정한 법령 단계(시행령, 조례는 도시·군계획조례)',
  })
  authorityLevel: RegulationAuthorityLevel

  @Column({
    length: 32,
    collation: 'C',
    comment:
      '조례를 정한 지자체(예: "경상북도 김천시", "서울특별시"). 시행령: "전국"',
  })
  jurisdiction: string

  @Column({
    type: 'decimal',
    precision: 7,
    scale: 3,
    comment: '한도 상한(%)',
  })
  maxPercent: string

  @Column({
    type: 'decimal',
    precision: 7,
    scale: 3,
    nullable: true,
    comment: '위임 범위 하한(영 제85조의 "이상")',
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

  @Column({length: 128, comment: '출처 법령·조례명'})
  sourceTitle: string

  @Column({
    length: 64,
    comment: '조·항·호(예: 제84조제1항제4호)',
  })
  sourceArticle: string

  @Column({length: 512, comment: '출처 원문 URL'})
  sourceUrl: string

  @Column({type: 'text', comment: '원문 발췌(해당 호)'})
  sourceText: string

  @Index('regulation_limit_rule_provision_idx')
  @Column({
    type: 'bigint',
    nullable: true,
    comment:
      '근거 조문(legal_provision.id). 수치를 확인한 그 버전의 조문을 가리킨다. 조문·시행일·원문이 모두 맞지 않아 연결하지 못했으면 null',
  })
  provisionId: string | null

  @ManyToOne(() => LegalProvision, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'provisionId',
    foreignKeyConstraintName: 'regulation_limit_rule_provision_fk',
  })
  provision: LegalProvision | null

  @Column({
    type: 'varchar',
    length: 32,
    nullable: true,
    comment: '법령ID·자치법규일련번호',
  })
  officialId: string | null

  @Column({
    type: 'varchar',
    length: 32,
    nullable: true,
    comment: '공포번호',
  })
  promulgationNo: string | null

  @Column({type: 'date', comment: '이 규칙을 확인한 버전의 시행일'})
  effectiveFrom: string

  @Column({
    type: 'date',
    nullable: true,
    comment: '다음 버전 시행일 전날. null이면 현행',
  })
  effectiveTo: string | null

  @Column({
    length: 16,
    comment:
      '검증 상태(초안, 원문대조: 원문과 대조함, 승인: 실무자 승인, 폐기)',
  })
  verificationStatus: RegulationRuleVerificationStatus

  @Column({length: 16, comment: '추출 주체(AI·수동)'})
  extractedBy: string

  @Column({
    type: 'varchar',
    length: 64,
    nullable: true,
    comment: '검증한 사람',
  })
  verifiedBy: string | null

  @Column({type: 'timestamptz', nullable: true, comment: '검증 일시'})
  verifiedAt: Date | null

  @CreateDateColumn({type: 'timestamptz', comment: '저장 일시'})
  createdAt: Date
}
