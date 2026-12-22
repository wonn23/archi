import type {
  BuildingOrdinanceClauseKind,
  BuildingOrdinanceClauseRow,
  RegulationRuleVerificationStatus,
} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'

/** 건축조례 조문 테이블의 한 행. */
export class BuildingOrdinanceClauseRowDto implements BuildingOrdinanceClauseRow {
  @ApiProperty({description: '조문 레코드 ID', example: '7'})
  id: string

  @ApiProperty({description: '조례를 정한 지자체', example: '경상북도 김천시'})
  jurisdiction: string

  @ApiProperty({description: '조례명', example: '김천시 건축 조례'})
  ordinanceTitle: string

  @ApiProperty({description: '공포번호', example: '1692'})
  promulgationNo: string

  @ApiProperty({
    description: '이 조문을 확인한 조례 버전의 시행일',
    example: '2025-12-26',
  })
  effectiveFrom: string

  @ApiProperty({
    description: '다음 버전 시행일 전날. null이면 현행',
    example: null,
    nullable: true,
    type: String,
  })
  effectiveTo: string | null

  @ApiProperty({description: '조·항·호', example: '제36조제1항'})
  article: string

  @ApiProperty({
    description:
      '레코드 종류(한도, 조건부한도, 적용제외, 적용대상, 위임, 절차, 미구조화)',
    enum: [
      '한도',
      '조건부한도',
      '적용제외',
      '적용대상',
      '위임',
      '절차',
      '미구조화',
    ],
    example: '한도',
  })
  kind: BuildingOrdinanceClauseKind

  @ApiProperty({description: '제한 항목', example: '정북일조이격'})
  metric: string

  @ApiProperty({
    description: '위임한 상위 조문',
    type: [String],
    example: ['건축법 제61조제1항'],
  })
  delegatedBy: string[]

  @ApiProperty({
    description: '삭제된 건축법 시행령 제86조제1항을 인용하는지',
    example: false,
  })
  citesRepealedProvision: boolean

  @ApiProperty({
    description:
      '적용 대상(용도지역·건축물 용도 등). null이면 상위 법령의 대상 그대로',
    example: null,
    nullable: true,
    type: Object,
  })
  scope: object | null

  @ApiProperty({
    description: '적용 조건식. null이면 조건 없음',
    example: null,
    nullable: true,
    type: Object,
  })
  condition: object | null

  @ApiProperty({
    description: '효과(구간·거리·층수·높이 등)',
    example: {minDistanceM: '2'},
    nullable: true,
    type: Object,
  })
  effect: object | null

  @ApiProperty({
    description: '의무 정도(필수, 재량)',
    enum: ['필수', '재량'],
    example: '필수',
  })
  obligation: '필수' | '재량'

  @ApiProperty({
    description: '조문 원문(개정 표시 포함)',
    example: '① 법 제61조…',
  })
  sourceText: string

  @ApiProperty({
    description: '출처 원문 URL',
    example: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1939689',
  })
  sourceUrl: string

  @ApiProperty({
    description: '검증 상태(초안, 원문대조, 승인, 폐기)',
    enum: ['초안', '원문대조', '승인', '폐기'],
    example: '원문대조',
  })
  verificationStatus: RegulationRuleVerificationStatus

  @ApiProperty({description: '추출 주체(AI, 수동)', example: 'AI'})
  extractedBy: string

  @ApiProperty({
    description: '비고',
    example: null,
    nullable: true,
    type: String,
  })
  note: string | null
}
