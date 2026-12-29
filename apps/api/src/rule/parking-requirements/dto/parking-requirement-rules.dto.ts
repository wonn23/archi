import type {
  ParkingRequirementRuleRow,
  ParkingRequirementRules,
  RegulationAuthorityLevel,
  RegulationRuleVerificationStatus,
  UncollectedParkingOrdinance,
} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'

export class ParkingRequirementRuleRowDto implements ParkingRequirementRuleRow {
  @ApiProperty({description: '규칙 번호', example: '12'})
  id: string

  @ApiProperty({description: '법령 단계', enum: ['시행령', '조례']})
  authorityLevel: RegulationAuthorityLevel

  @ApiProperty({
    description: "조례를 정한 지자체. 시행령은 '전국'",
    example: '경상북도 김천시',
  })
  jurisdiction: string

  @ApiProperty({
    description: '조례가 기준을 나누는 구역. 나누지 않으면 전체',
    example: '전체',
  })
  region: string

  @ApiProperty({
    description: '적용 용도(건축법 시행령 별표 1의 이름)',
    example: ['위락시설'],
  })
  uses: string[]

  @ApiProperty({
    description: '적용 용도 가운데 이 호에서 빼는 용도',
    example: ['관람장'],
  })
  excludedUses: string[]

  @ApiProperty({
    description: '별표의 시설물 칸 원문',
    example: '1. 위락시설',
  })
  facilityText: string

  @ApiProperty({
    description: '별표의 설치기준 칸 원문',
    example: '시설면적 100㎡당 1대',
  })
  criteriaText: string

  @ApiProperty({
    description: '법령·조례명',
    example: '김천시 주차장 설치 및 관리 조례',
  })
  sourceTitle: string

  @ApiProperty({
    description: '조문과 별표의 호',
    example: '제17조제1항, 별표 6 제1호',
  })
  sourceArticle: string

  @ApiProperty({description: '원문 주소'})
  sourceUrl: string

  @ApiProperty({description: '공포번호', example: '1596'})
  promulgationNo: string

  @ApiProperty({description: '시행일', example: '2024-11-14'})
  effectiveFrom: string

  @ApiProperty({
    description: '다음 버전 시행일 전날. 현행이면 null',
    type: String,
    nullable: true,
    example: null,
  })
  effectiveTo: string | null

  @ApiProperty({
    description: '검증 상태',
    enum: ['초안', '원문대조', '승인', '폐기'],
  })
  verificationStatus: RegulationRuleVerificationStatus
}

export class UncollectedParkingOrdinanceDto implements UncollectedParkingOrdinance {
  @ApiProperty({description: '지자체', example: '경상북도 문경시'})
  jurisdiction: string

  @ApiProperty({description: '조례명', example: '문경시 주차장 조례'})
  title: string

  @ApiProperty({description: '원문 주소'})
  sourceUrl: string

  @ApiProperty({description: '옮기지 못한 까닭'})
  reason: string
}

export class ParkingRequirementRulesDto implements ParkingRequirementRules {
  @ApiProperty({
    description: '규칙 목록',
    type: [ParkingRequirementRuleRowDto],
  })
  rules: ParkingRequirementRuleRowDto[]

  @ApiProperty({
    description: '설치기준을 규칙으로 옮기지 못한 조례',
    type: [UncollectedParkingOrdinanceDto],
  })
  uncollected: UncollectedParkingOrdinanceDto[]
}
