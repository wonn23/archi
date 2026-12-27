import {LedgerRule} from '@/legal/ledger/entities/ledger-rule.entity'
import type {
  RegulationAuthorityLevel,
  RegulationRuleVerificationStatus,
} from '@archi/types'
import {
  ForeignKey,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm'
import type {
  ParkingFormula,
  ParkingRegion,
  ReviewCondition,
} from '@/parking-requirements/utils/rules'

@Entity({
  name: 'parking_requirement_rule',
  schema: 'stage',
  synchronize: false,
  comment: '부설주차장 설치 기준을 관할·시설 용도·면적 조건별로 저장한다.',
})
@Index(
  'parking_requirement_rule_version_uq',
  ['jurisdiction', 'effectiveFrom', 'itemKey', 'region'],
  {unique: true},
)
@ForeignKey(() => LedgerRule, ['ruleId'], ['id'], {
  name: 'parking_requirement_rule_rule_id_fkey',
})
@ForeignKey(
  () => LedgerRule,
  ['ruleId', 'sourceTable', 'id'],
  ['id', 'sourceTable', 'sourceId'],
  {name: 'parking_requirement_rule_rule_id_source_table_id_fkey'},
)
@Index('parking_requirement_rule_rule_id_idx', ['ruleId'])
export class ParkingRequirementRule {
  @PrimaryGeneratedColumn('identity', {
    generatedIdentity: 'BY DEFAULT',
    type: 'bigint',
    primaryKeyConstraintName: 'parking_requirement_rule_pkey',
    comment: '주차장 설치 기준의 개별 항목 ID',
  })
  id: string

  @Column({
    length: 16,
    collation: 'C',
    comment: '규칙을 정한 법령 단계(시행령, 조례)',
  })
  authorityLevel: RegulationAuthorityLevel

  @Column({
    length: 32,
    collation: 'C',
    comment: '조례를 정한 지자체(예: "경상북도 김천시"). 시행령: "전국"',
  })
  jurisdiction: string

  @Column({
    length: 32,
    comment:
      '별표 안의 항목(예: "제2호", 한 호를 나누면 "제2호-2", "비고1-가")',
  })
  itemKey: string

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

  @Column({length: 128, comment: '출처 법령·조례명'})
  sourceTitle: string

  @Column({
    length: 64,
    comment: '조문과 별표의 호(예: "제17조제1항, 별표 6 제2호")',
  })
  sourceArticle: string

  @Column({length: 512, comment: '출처 원문 URL'})
  sourceUrl: string

  @Column({type: 'text', comment: '별표의 시설물 칸 원문'})
  facilityText: string

  @Column({type: 'text', comment: '별표의 설치기준 칸 원문'})
  criteriaText: string

  @Column({length: 32, comment: '법령일련번호·자치법규일련번호(법제처 MST)'})
  officialId: string

  @Column({length: 32, comment: '공포번호'})
  promulgationNo: string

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

  @CreateDateColumn({
    type: 'timestamptz',
    comment: '해당 기록을 DB에 처음 저장한 시각',
  })
  createdAt: Date

  @Column({
    name: 'rule_id',
    type: 'bigint',
    nullable: true,
    select: false,
    comment: '연결된 ledger.rule 버전 ID. 미연결이면 비어 있다',
  })
  ruleId?: string | null

  @Column({
    name: 'source_table',
    type: 'text',
    nullable: true,
    asExpression: "'parking_requirement_rule'::text",
    generatedType: 'STORED',
    insert: false,
    update: false,
    select: false,
    comment: '원천 테이블을 나타내는 자동 생성값 parking_requirement_rule',
  })
  sourceTable?: string | null
}
