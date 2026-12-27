import {LedgerRule} from '@/legal/ledger/entities/ledger-rule.entity'
import type {
  RegulationRuleVerificationStatus,
  ReviewAuthorityLevel,
} from '@archi/types'
import {
  ForeignKey,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm'
import type {ZoningDistrict} from '@/regulation-limits/utils/zoning-districts'
import type {
  SetbackBoundary,
  SetbackCondition,
  SetbackMeasuredFrom,
} from '@/setback/utils/rules'

@Entity({
  name: 'setback_rule',
  schema: 'stage',
  synchronize: false,
  comment:
    '대지 안의 공지 검토에 필요한 건축선·인접대지경계선별 이격 기준과 예외를 저장한다.',
})
@Index(
  'setback_rule_version_uq',
  ['jurisdiction', 'effectiveFrom', 'itemKey'],
  {unique: true},
)
@ForeignKey(() => LedgerRule, ['ruleId'], ['id'], {
  name: 'setback_rule_rule_id_fkey',
})
@ForeignKey(
  () => LedgerRule,
  ['ruleId', 'sourceTable', 'id'],
  ['id', 'sourceTable', 'sourceId'],
  {name: 'setback_rule_rule_id_source_table_id_fkey'},
)
@Index('setback_rule_rule_id_idx', ['ruleId'])
export class SetbackRule {
  @PrimaryGeneratedColumn('identity', {
    generatedIdentity: 'BY DEFAULT',
    type: 'bigint',
    primaryKeyConstraintName: 'setback_rule_pkey',
    comment: '대지 안의 공지 기준의 개별 항목 ID',
  })
  id: string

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
    length: 16,
    comment: '거리를 재기 시작하는 선(건축선, 인접대지경계선)',
  })
  boundary: SetbackBoundary

  @Column({length: 32, comment: '별표의 위치(예: "제1호다목-1")'})
  itemKey: string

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

  @Column({length: 128, comment: '출처 법령·조례명'})
  sourceTitle: string

  @Column({length: 64, comment: '조문과 별표(예: "제34조, 별표 4")'})
  sourceArticle: string

  @Column({length: 512, comment: '출처 원문 URL'})
  sourceUrl: string

  @Column({type: 'text', comment: '조문과 별표 원문'})
  sourceText: string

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
    asExpression: "'setback_rule'::text",
    generatedType: 'STORED',
    insert: false,
    update: false,
    select: false,
    comment: '원천 테이블을 나타내는 자동 생성값 setback_rule',
  })
  sourceTable?: string | null
}
