import {LedgerFragment} from '@/legal/ledger/entities/ledger-fragment.entity'
import {LedgerRule} from '@/legal/ledger/entities/ledger-rule.entity'
import {LedgerTopic} from '@/legal/review/entities/ledger-topic.entity'
import type {RegulationRuleVerificationStatus} from '@archi/types'
import {
  ForeignKey,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm'
import type {
  ClauseCondition,
  ClauseEffect,
  ClauseKind,
  ClauseObligation,
  ClauseScope,
} from '@/regulation-limits/seed/building-ordinances/clause'

@Entity({
  name: 'building_ordinance_clause',
  schema: 'stage',
  synchronize: false,
  comment:
    '지자체 건축 조례의 일조·높이·이격 관련 조항을 적용 조건과 예외별로 저장한다.',
})
@Index(
  'building_ordinance_clause_version_uq',
  ['jurisdiction', 'officialId', 'effectiveFrom', 'article', 'metric', 'kind'],
  {unique: true},
)
@ForeignKey(() => LedgerRule, ['ruleId'], ['id'], {
  name: 'building_ordinance_clause_rule_id_fkey',
})
@ForeignKey(
  () => LedgerRule,
  ['ruleId', 'sourceTable', 'id'],
  ['id', 'sourceTable', 'sourceId'],
  {name: 'building_ordinance_clause_rule_id_source_table_id_fkey'},
)
@ForeignKey(() => LedgerTopic, ['topicId'], ['id'], {
  name: 'building_ordinance_clause_topic_id_fkey',
})
@ForeignKey(() => LedgerFragment, ['fragmentId'], ['id'], {
  name: 'building_ordinance_clause_fragment_id_fkey',
})
@Index('building_ordinance_clause_rule_id_idx', ['ruleId'])
export class BuildingOrdinanceClause {
  @PrimaryGeneratedColumn('identity', {
    generatedIdentity: 'BY DEFAULT',
    type: 'bigint',
    primaryKeyConstraintName: 'building_ordinance_clause_pkey',
    comment: '조례에서 추출한 개별 제한 또는 예외 항목의 ID',
  })
  id: string

  @Column({
    length: 32,
    collation: 'C',
    comment: '조례를 정한 지자체(예: "경상북도 김천시", "서울특별시")',
  })
  jurisdiction: string

  @Column({length: 128, comment: '조례명(예: "김천시 건축 조례")'})
  ordinanceTitle: string

  @Column({
    length: 32,
    comment: '자치법규일련번호(법제처 MST). 버전마다 다르다',
  })
  officialId: string

  @Column({length: 32, comment: '공포번호'})
  promulgationNo: string

  @Column({type: 'date', comment: '이 조문을 확인한 조례 버전의 시행일'})
  effectiveFrom: string

  @Column({
    type: 'date',
    nullable: true,
    comment: '다음 버전 시행일 전날. null이면 현행',
  })
  effectiveTo: string | null

  @Column({
    length: 64,
    comment:
      '조·항·호 또는 별표(예: "제36조제1항", "제38조제1항제3호", "별표 3")',
  })
  article: string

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

  @Column({type: 'text', comment: '조문 원문(개정 표시 포함)'})
  sourceText: string

  @Column({length: 512, comment: '출처 원문 URL'})
  sourceUrl: string

  @Column({
    length: 16,
    default: '초안',
    comment:
      '검증 상태(초안: 자동 추출, 원문대조: 사람이 원문과 대조함, 승인: 실무자 승인, 폐기)',
  })
  verificationStatus: RegulationRuleVerificationStatus

  @Column({length: 16, comment: '추출 주체(AI·수동)'})
  extractedBy: string

  @Column({type: 'text', nullable: true, comment: '비고(읽을 때 남긴 말)'})
  note: string | null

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
    comment: '연결된 ledger.rule 버전 ID. 대응하지 못한 경우 비어 있다',
  })
  ruleId?: string | null

  @Column({
    name: 'source_table',
    type: 'text',
    nullable: true,
    asExpression: "'building_ordinance_clause'::text",
    generatedType: 'STORED',
    insert: false,
    update: false,
    select: false,
    comment: '원천 테이블을 나타내는 자동 생성값 building_ordinance_clause',
  })
  sourceTable?: string | null

  @Column({
    name: 'topic_id',
    type: 'bigint',
    nullable: true,
    select: false,
    comment: '연결된 ledger.topic 검토 항목 ID',
  })
  topicId?: string | null

  @Column({
    name: 'fragment_id',
    type: 'bigint',
    nullable: true,
    select: false,
    comment: '조례의 근거로 연결한 ledger.fragment 조문 조각 ID',
  })
  fragmentId?: string | null
}
