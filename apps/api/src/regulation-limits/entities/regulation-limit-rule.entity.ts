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

/**
 * 법정 한도 규칙. 한 행 = 한 법령(조례) 버전의 한 조문이 한 용도지역에 정한 수치.
 * 규칙은 오프라인으로 원문에서 추출·검증해 넣는다. 검토할 때마다 AI가 값을 판단하지 않는다.
 */
@Entity('regulation_limit_rule')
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

  @Column({type: 'varchar', length: 32})
  metric: RegulationLimitMetric

  /** 용도지역명(브이월드·토지이음 표기) */
  @Column({type: 'varchar', length: 32})
  zoningDistrict: string

  @Column({type: 'varchar', length: 16})
  authorityLevel: RegulationAuthorityLevel

  /** 조례를 정한 지자체(예: '경상북도 김천시', '서울특별시'). 시행령: '전국' */
  @Column({type: 'varchar', length: 32})
  jurisdiction: string

  @Column({type: 'decimal', precision: 7, scale: 3})
  maxPercent: string

  /** 위임 범위 하한(영 제85조의 "이상") */
  @Column({type: 'decimal', precision: 7, scale: 3, nullable: true})
  minPercent: string | null

  @Column({type: 'varchar', length: 64, nullable: true})
  conditionFlag: RuleConditionFlag | null

  @Column({type: 'varchar', length: 255, nullable: true})
  conditionNote: string | null

  @Column({type: 'varchar', length: 128})
  sourceTitle: string

  /** 조·항·호(예: 제84조제1항제4호) */
  @Column({type: 'varchar', length: 64})
  sourceArticle: string

  @Column({type: 'varchar', length: 512})
  sourceUrl: string

  /** 원문 발췌(해당 호) */
  @Column({type: 'text'})
  sourceText: string

  /** 법령ID·자치법규일련번호 */
  @Column({type: 'varchar', length: 32, nullable: true})
  officialId: string | null

  @Column({type: 'varchar', length: 32, nullable: true})
  promulgationNo: string | null

  /** 이 규칙을 확인한 버전의 시행일 */
  @Column({type: 'date'})
  effectiveFrom: string

  /** 다음 버전 시행일 전날. null이면 현행 */
  @Column({type: 'date', nullable: true})
  effectiveTo: string | null

  @Column({type: 'varchar', length: 16})
  verificationStatus: RegulationRuleVerificationStatus

  /** 추출 주체(AI·MANUAL) */
  @Column({type: 'varchar', length: 16})
  extractedBy: string

  @Column({type: 'varchar', length: 64, nullable: true})
  verifiedBy: string | null

  @Column({type: 'datetime', nullable: true})
  verifiedAt: Date | null

  @CreateDateColumn()
  createdAt: Date
}
