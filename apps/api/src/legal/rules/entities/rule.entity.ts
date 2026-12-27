import {ReviewTopic} from '@/legal/review/entities/review-topic.entity'
import type {
  RegulationRuleVerificationStatus,
  ReviewAuthorityLevel,
} from '@archi/types'
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {RuleProvision} from './rule-provision.entity'

/** 규칙의 종류. 건물용도는 값 테이블 없이 코드가 판정하고, 개정 추적을 위해 근거만 둔다 */
export type RuleType =
  | '건폐율용적률'
  | '대지안의공지'
  | '공개공지'
  | '부설주차장'
  | '높이일조'
  | '건물용도'

@Entity({
  name: 'rule',
  comment:
    '계산과 판정에 쓰는 규칙의 공통 정보(지역, 시행 기간, 출처, 검증 상태). 계산에 쓰는 값은 종류별 테이블에 있다.',
})
@Unique('rule_version_uq', [
  'ruleType',
  'jurisdiction',
  'effectiveFrom',
  'itemKey',
])
export class Rule {
  @PrimaryGeneratedColumn({type: 'bigint', comment: '규칙 하나의 ID'})
  id: string

  @Column({
    length: 16,
    comment:
      '규칙 종류(건폐율용적률, 대지안의공지, 공개공지, 부설주차장, 높이일조, 건물용도)',
  })
  ruleType: RuleType

  @Index('rule_topic_idx')
  @Column({
    type: 'bigint',
    nullable: true,
    comment: '검토 주제(review_topic.id). 주제를 아직 정하지 않았으면 null',
  })
  topicId: string | null

  @ManyToOne(() => ReviewTopic, {onDelete: 'RESTRICT'})
  @JoinColumn({name: 'topicId', foreignKeyConstraintName: 'rule_topic_fk'})
  topic: ReviewTopic | null

  @Column({
    length: 16,
    collation: 'C',
    comment: '규칙을 정한 법령 단계(법률, 시행령, 조례)',
  })
  authorityLevel: ReviewAuthorityLevel

  @Column({
    length: 32,
    collation: 'C',
    comment: '조례를 정한 지자체(예: "경상북도 김천시"). 법률·시행령: "전국"',
  })
  jurisdiction: string

  @Column({
    length: 200,
    comment:
      '종류·지역·시행일이 같은 규칙끼리 구분하는 값(예: 공지는 "제1호다목-1", 건폐율은 "건폐율|제1종일반주거지역")',
  })
  itemKey: string

  @Column({length: 128, comment: '출처 법령·조례명'})
  sourceTitle: string

  @Column({
    length: 64,
    comment: '조문과 별표(예: "제84조제1항제4호", "제34조, 별표 4")',
  })
  sourceArticle: string

  @Column({length: 512, comment: '출처 원문 URL'})
  sourceUrl: string

  @Column({
    type: 'text',
    nullable: true,
    comment:
      '원문 발췌. 종류별 테이블에 칸별 원문만 두는 규칙(부설주차장)은 null',
  })
  sourceText: string | null

  @Column({
    type: 'varchar',
    length: 32,
    nullable: true,
    comment:
      '법령일련번호·자치법규일련번호(법제처 MST). legal_document.serialNo와 같은 값. 모르면 null',
  })
  serialNo: string | null

  @Column({
    type: 'varchar',
    length: 32,
    nullable: true,
    comment: '공포번호. 모르면 null',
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
    default: '초안',
    comment:
      '검증 상태(초안: 자동 추출, 원문대조: 원문과 대조함, 승인: 실무자 승인, 폐기)',
  })
  verificationStatus: RegulationRuleVerificationStatus

  @Column({length: 16, comment: '추출 주체(AI·수동)'})
  extractedBy: string

  @Column({
    type: 'varchar',
    length: 64,
    nullable: true,
    comment: '검증한 사람. 없으면 null',
  })
  verifiedBy: string | null

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '검증 일시. 없으면 null',
  })
  verifiedAt: Date | null

  @Column({
    type: 'bigint',
    nullable: true,
    comment:
      '이 규칙이 대신하는 앞 규칙(rule.id). 규칙은 덮어쓰지 않고 새 행을 만든다. 처음 만든 규칙이면 null',
  })
  previousRuleId: string | null

  @ManyToOne(() => Rule, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'previousRuleId',
    foreignKeyConstraintName: 'rule_previous_rule_fk',
  })
  previousRule: Rule | null

  @OneToMany(() => RuleProvision, ({rule}) => rule)
  provisions: RuleProvision[]

  @CreateDateColumn({
    type: 'timestamptz',
    comment: '해당 기록을 DB에 처음 저장한 시각',
  })
  createdAt: Date
}
