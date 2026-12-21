import type {RegulationRuleVerificationStatus} from '@archi/types'
import {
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

@Entity({name: 'building_ordinance_clause'})
@Index(
  'building_ordinance_clause_version_uq',
  ['jurisdiction', 'effectiveFrom', 'article', 'metric', 'kind'],
  {unique: true},
)
export class BuildingOrdinanceClause {
  @PrimaryGeneratedColumn({type: 'bigint'})
  id: string

  @Column({
    length: 32,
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
    comment: '조·항·호(예: "제36조제1항", "제38조제1항제3호")',
  })
  article: string

  @Column({
    length: 16,
    comment:
      '레코드 종류(LIMIT 한도, ALT_LIMIT 조건부 다른 한도, EXEMPT 적용 제외, SCOPE 적용 대상, DEFER 다른 계획에 위임, PROCEDURE 절차, UNSTRUCTURED 값을 읽지 못한 조문)',
  })
  kind: ClauseKind

  @Column({
    length: 48,
    comment:
      '제한 항목(예: NORTH_SETBACK 정북 일조 이격, ADJACENT_WINDOW_DISTANCE 채광창 이격, APARTMENT_SPACING 인동거리, MAX_FLOORS, MAX_HEIGHT_M)',
  })
  metric: string

  @Column({
    type: 'json',
    comment:
      '위임한 상위 조문(예: ["건축법 제61조제1항", "건축법 시행령 제86조제1항"]). 조 번호가 시·군마다 달라 이것으로 항의 종류를 가린다',
  })
  delegatedBy: string[]

  @Column({
    comment: '2026-11-10 삭제된 건축법 시행령 제86조제1항을 인용하는지',
  })
  citesRepealedProvision: boolean

  @Column({
    type: 'json',
    nullable: true,
    comment:
      '적용 대상(용도지역·건축물 용도 등). null이면 상위 법령의 대상 그대로',
  })
  scope: ClauseScope | null

  @Column({
    type: 'json',
    nullable: true,
    comment:
      '적용 조건식(all·any·not·fact·manual). 엔진은 참·거짓·미정으로 평가하고 manual은 미정(검토필요)으로 본다. null이면 조건 없음',
  })
  condition: ClauseCondition | null

  @Column({
    type: 'json',
    nullable: true,
    comment:
      '효과(예: {"tiers": [...]}, {"minDistanceM": "2"}). 수치는 10진 문자열, 비율은 분수 문자열("1/2")',
  })
  effect: ClauseEffect | null

  @Column({
    length: 8,
    comment:
      '의무 정도(MUST 하여야 한다·적용하지 아니한다, MAY 할 수 있다·적용하지 아니할 수 있다). MAY 면제는 자동으로 적용하지 않고 검토필요로 둔다',
  })
  obligation: ClauseObligation

  @Column({type: 'text', comment: '조문 원문(개정 표시 포함)'})
  sourceText: string

  @Column({length: 512, comment: '출처 원문 URL'})
  sourceUrl: string

  @Column({
    length: 16,
    default: 'DRAFT',
    comment:
      '검증 상태(DRAFT 자동 추출, SOURCE_CHECKED 사람이 원문 대조, APPROVED 실무자 승인, REJECTED 폐기)',
  })
  verificationStatus: RegulationRuleVerificationStatus

  @Column({length: 16, comment: '추출 주체(AI·MANUAL)'})
  extractedBy: string

  @Column({type: 'text', nullable: true, comment: '비고(읽을 때 남긴 말)'})
  note: string | null

  @CreateDateColumn({comment: '저장 일시'})
  createdAt: Date
}
