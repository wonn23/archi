import type {
  RegulationRuleVerificationStatus,
  ReviewAuthorityLevel,
} from '@archi/types'
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm'
import type {
  OpenSpaceAreaBase,
  OpenSpaceInstallation,
  OpenSpaceLandscaping,
  OpenSpaceRatio,
  OpenSpaceRelaxation,
  OpenSpaceTarget,
} from '@/open-space/utils/rules'

@Entity({name: 'open_space_rule', schema: 'stage'})
@Index(
  'open_space_rule_version_uq',
  ['jurisdiction', 'effectiveFrom', 'itemKey'],
  {unique: true},
)
export class OpenSpaceRule {
  @PrimaryGeneratedColumn({type: 'bigint'})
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

  @Column({length: 32, comment: '조 번호(예: "제29조")'})
  itemKey: string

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

  @Column({length: 128, comment: '출처 법령·조례명'})
  sourceTitle: string

  @Column({
    length: 64,
    comment: '조문(예: "제29조제1항부터 제4항까지")',
  })
  sourceArticle: string

  @Column({length: 512, comment: '출처 원문 URL'})
  sourceUrl: string

  @Column({type: 'text', comment: '조문 원문'})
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

  @CreateDateColumn({type: 'timestamptz', comment: '저장 일시'})
  createdAt: Date
}
