import type {
  ParkingRequirement,
  ParkingRequirementEvidence,
  ParkingRequirementStatus,
  RegulationAuthorityLevel,
  RegulationRuleVerificationStatus,
} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'

export class ParkingRequirementEvidenceDto implements ParkingRequirementEvidence {
  @ApiProperty({description: '규칙 id', example: '1'})
  ruleId: string

  @ApiProperty({
    description: '법령 단계',
    enum: ['시행령', '조례'],
    example: '조례',
  })
  authorityLevel: RegulationAuthorityLevel

  @ApiProperty({
    description: '기준을 정한 관할. 시행령은 전국',
    example: '경상북도 김천시',
  })
  jurisdiction: string

  @ApiProperty({
    description: '법령·조례명',
    example: '김천시 주차장 설치 및 관리 조례',
  })
  sourceTitle: string

  @ApiProperty({
    description: '조문과 별표의 호',
    example: '제17조제1항, 별표 6 제2호',
  })
  sourceArticle: string

  @ApiProperty({
    description: '원문 주소',
    example: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1985395',
  })
  sourceUrl: string

  @ApiProperty({
    description: '별표의 시설물 칸 원문',
    example: '1. 위락시설',
  })
  facilityText: string

  @ApiProperty({
    description: '별표의 설치기준 칸 원문',
    example: '○시설면적 150㎡당 1대(시설면적/150㎡)',
  })
  criteriaText: string

  @ApiProperty({description: '시행일', example: '2024-11-14'})
  effectiveFrom: string

  @ApiProperty({
    description: '시행 종료일. 현행이면 null',
    type: String,
    nullable: true,
    example: null,
  })
  effectiveTo: string | null

  @ApiProperty({
    description: '검증 상태',
    enum: ['초안', '원문대조', '승인', '폐기'],
    example: '원문대조',
  })
  verificationStatus: RegulationRuleVerificationStatus

  @ApiProperty({
    description: '이 기준으로 계산한 대수. 시설면적으로 계산할 수 없으면 null',
    type: Number,
    nullable: true,
    example: 7,
  })
  spaces: number | null

  @ApiProperty({
    description:
      '정수로 만들기 전의 실제 계산값(10진 문자열). 화면에서 반올림해 보여준다',
    type: String,
    nullable: true,
    example: '6.6666666666666666667',
  })
  rawSpaces: string | null

  @ApiProperty({
    description: '이 기준의 계산식',
    type: String,
    nullable: true,
    example:
      '1000㎡ ÷ 150㎡ = 6.6666666666666666667 → 7대 (소수점 이하 0.5 이상은 1대, 미만은 버림)',
  })
  calculation: string | null
}

/** 부설주차장 최소 대수 산출 결과. */
export class ParkingRequirementDto implements ParkingRequirement {
  @ApiProperty({
    description: '확정 여부. 관할 조례가 없거나 예외 확인이 필요하면 확인필요',
    enum: ['확정', '확인필요'],
    example: '확정',
  })
  status: ParkingRequirementStatus

  @ApiProperty({
    description: '최소 대수. 시설면적만으로 계산할 수 없으면 null',
    type: Number,
    nullable: true,
    example: 7,
  })
  minSpaces: number | null

  @ApiProperty({
    description:
      '정수로 만들기 전의 실제 계산값(10진 문자열). 화면에서 반올림해 보여준다',
    type: String,
    nullable: true,
    example: '6.6666666666666666667',
  })
  rawSpaces: string | null

  @ApiProperty({
    description: '계산식',
    type: String,
    nullable: true,
    example:
      '1000㎡ ÷ 150㎡ = 6.6666666666666666667 → 7대 (소수점 이하 0.5 이상은 1대, 미만은 버림)',
  })
  calculation: string | null

  @ApiProperty({
    description: '최소 대수를 낸 기준. 시행령이면 참고값이다',
    type: String,
    nullable: true,
    enum: ['시행령', '조례'],
    example: '조례',
  })
  basisLevel: RegulationAuthorityLevel | null

  @ApiProperty({
    description: '조례를 고른 관할. 없으면 null',
    type: String,
    nullable: true,
    example: '경상북도 김천시',
  })
  jurisdiction: string | null

  @ApiProperty({
    description: '대지의 법정동명',
    type: String,
    nullable: true,
    example: '경상북도 김천시 평화동',
  })
  address: string | null

  @ApiProperty({description: '입력한 용도', example: '공공업무시설'})
  buildingUse: string

  @ApiProperty({description: '입력한 시설면적(㎡)', example: '1000'})
  facilityAreaSqm: string

  @ApiProperty({description: '법규 기준일', example: '2026-12-23'})
  referenceDate: string

  @ApiProperty({
    description:
      '근거. 첫째가 최소 대수의 근거이고, 비교용 시행령 기준이 뒤따른다',
    type: [ParkingRequirementEvidenceDto],
  })
  evidence: ParkingRequirementEvidenceDto[]

  @ApiProperty({
    description: '확인필요의 사유',
    type: [String],
    example: [],
  })
  reasons: string[]

  @ApiProperty({
    description: '상태를 바꾸지 않는 참고 안내',
    type: [String],
    example: ['오피스텔에는 다른 기준이 적용됩니다.'],
  })
  notices: string[]

  @ApiProperty({
    description: '사람이 원문과 대조하지 않은 초안 규칙을 썼는지',
    required: false,
    example: true,
  })
  usesDraftRules?: boolean
}
