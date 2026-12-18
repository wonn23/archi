import type {
  RegulationAuthorityLevel,
  RegulationLimitMetric,
  RegulationRuleVerificationStatus,
} from '@archi/types'
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm'
import type {RuleConditionFlag} from '../utils/rules'

@Entity({
  name: 'regulation_limit_rule',
  comment:
    '법정 한도 규칙. 한 행 = 한 법령(조례) 버전의 한 조문이 한 용도지역에 정한 수치. 규칙은 오프라인으로 원문에서 추출·검증해 넣는다. 검토할 때마다 AI가 값을 판단하지 않는다',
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
    type: 'varchar',
    length: 32,
    comment: '한도 종류(BUILDING_COVERAGE 건폐율, FLOOR_AREA_RATIO 용적률)',
  })
  metric: RegulationLimitMetric

  @Column({
    type: 'varchar',
    length: 32,
    comment: '용도지역명(브이월드·토지이음 표기)',
  })
  zoningDistrict: string

  @Column({
    type: 'varchar',
    length: 16,
    comment: '규칙을 정한 법령 단계(DECREE 시행령, ORDINANCE 도시·군계획조례)',
  })
  authorityLevel: RegulationAuthorityLevel

  @Column({
    type: 'varchar',
    length: 32,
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

  @Column({type: 'varchar', length: 128, comment: '출처 법령·조례명'})
  sourceTitle: string

  @Column({
    type: 'varchar',
    length: 64,
    comment: '조·항·호(예: 제84조제1항제4호)',
  })
  sourceArticle: string

  @Column({type: 'varchar', length: 512, comment: '출처 원문 URL'})
  sourceUrl: string

  @Column({type: 'text', comment: '원문 발췌(해당 호)'})
  sourceText: string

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
    type: 'varchar',
    length: 16,
    comment:
      '검증 상태(DRAFT 초안, SOURCE_CHECKED 원문 대조, APPROVED 실무자 승인, REJECTED 폐기)',
  })
  verificationStatus: RegulationRuleVerificationStatus

  @Column({type: 'varchar', length: 16, comment: '추출 주체(AI·MANUAL)'})
  extractedBy: string

  @Column({
    type: 'varchar',
    length: 64,
    nullable: true,
    comment: '검증한 사람',
  })
  verifiedBy: string | null

  @Column({type: 'datetime', nullable: true, comment: '검증 일시'})
  verifiedAt: Date | null

  @CreateDateColumn({comment: '저장 일시'})
  createdAt: Date
}
