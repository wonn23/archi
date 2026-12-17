import type {
  RegulationAuthorityLevel,
  RegulationLimitBasis,
  RegulationLimitMetric,
  RegulationLimits,
  RegulationLimitStatus,
  RegulationMetricLimit,
  RegulationRuleVerificationStatus,
  RegulationZoneLimit,
} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'

const STATUSES: RegulationLimitStatus[] = [
  'CONFIRMED',
  'NEEDS_REVIEW',
  'MANUAL_REVIEW',
  'UNDETERMINABLE',
]
const STATUS_DESCRIPTION =
  'CONFIRMED 확정, NEEDS_REVIEW 검토필요, MANUAL_REVIEW 수동검토, UNDETERMINABLE 판단불가'

/** 한도의 근거 규칙 하나. */
export class RegulationLimitBasisDto implements RegulationLimitBasis {
  @ApiProperty({description: '규칙 ID', example: '7'})
  ruleId: string

  @ApiProperty({
    description: '법령 단계(DECREE 시행령, ORDINANCE 조례)',
    enum: ['DECREE', 'ORDINANCE'],
    example: 'ORDINANCE',
  })
  authorityLevel: RegulationAuthorityLevel

  @ApiProperty({description: '법령·조례명', example: '김천시 도시계획 조례'})
  sourceTitle: string

  @ApiProperty({description: '조·항·호', example: '제59조제4호'})
  sourceArticle: string

  @ApiProperty({
    description: '원문 주소',
    example: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2112719',
  })
  sourceUrl: string

  @ApiProperty({
    description: '원문 발췌',
    example: '4. 제2종일반주거지역 : 60퍼센트 이하',
  })
  sourceText: string

  @ApiProperty({description: '시행일', example: '2026-02-26'})
  effectiveFrom: string

  @ApiProperty({description: '상한(%)', example: '60'})
  maxPercent: string

  @ApiProperty({
    description: '위임 범위 하한(%). 영 제85조의 "이상"',
    example: null,
    nullable: true,
    type: String,
  })
  minPercent: string | null

  @ApiProperty({
    description: '검증 상태(SOURCE_CHECKED 원문 대조, APPROVED 실무자 승인)',
    enum: ['DRAFT', 'SOURCE_CHECKED', 'APPROVED', 'REJECTED'],
    example: 'SOURCE_CHECKED',
  })
  verificationStatus: RegulationRuleVerificationStatus
}

/** 용도지역 하나의 한도. */
export class RegulationZoneLimitDto implements RegulationZoneLimit {
  @ApiProperty({description: '용도지역명', example: '제2종일반주거지역'})
  zoningDistrictName: string

  @ApiProperty({
    description: STATUS_DESCRIPTION,
    enum: STATUSES,
    example: 'CONFIRMED',
  })
  status: RegulationLimitStatus

  @ApiProperty({
    description: '한도(%). 산출하지 못하면 null',
    example: '60',
    nullable: true,
    type: String,
  })
  limitPercent: string | null

  @ApiProperty({description: '확정값이 아니라 참고값인지', example: false})
  isReferenceOnly: boolean

  @ApiProperty({description: '근거 규칙', type: [RegulationLimitBasisDto]})
  basis: RegulationLimitBasisDto[]

  @ApiProperty({description: '확정하지 못한 사유', type: [String], example: []})
  reasons: string[]
}

/** 건폐율 또는 용적률 하나의 결과. */
export class RegulationMetricLimitDto implements RegulationMetricLimit {
  @ApiProperty({
    description: '항목(BUILDING_COVERAGE 건폐율, FLOOR_AREA_RATIO 용적률)',
    enum: ['BUILDING_COVERAGE', 'FLOOR_AREA_RATIO'],
    example: 'BUILDING_COVERAGE',
  })
  metric: RegulationLimitMetric

  @ApiProperty({
    description: STATUS_DESCRIPTION,
    enum: STATUSES,
    example: 'CONFIRMED',
  })
  status: RegulationLimitStatus

  @ApiProperty({
    description: '대지 전체 한도(%). 용도지역이 하나이고 확정일 때만 있다',
    example: '60',
    nullable: true,
    type: String,
  })
  limitPercent: string | null

  @ApiProperty({
    description: '대지면적 × 한도(㎡). 반올림하지 않는다',
    example: '600',
    nullable: true,
    type: String,
  })
  maxAreaSqm: string | null

  @ApiProperty({description: '용도지역별 한도', type: [RegulationZoneLimitDto]})
  zones: RegulationZoneLimitDto[]
}

/** 법정 한도 조회 응답. */
export class RegulationLimitsDto implements RegulationLimits {
  @ApiProperty({description: '필지고유번호', example: '4715010500102980003'})
  pnu: string

  @ApiProperty({
    description: '법정동명. 적용할 조례를 정한다. 못 가져오면 null',
    example: '경상북도 김천시 평화동',
    nullable: true,
    type: String,
  })
  address: string | null

  @ApiProperty({description: '법규 기준일', example: '2026-12-17'})
  referenceDate: string

  @ApiProperty({
    description: STATUS_DESCRIPTION,
    enum: STATUSES,
    example: 'NEEDS_REVIEW',
  })
  status: RegulationLimitStatus

  @ApiProperty({
    description: '토지대장 면적(㎡). 못 가져오면 null',
    example: '5859.6',
    nullable: true,
    type: String,
  })
  siteAreaSqm: string | null

  @ApiProperty({description: '건폐율·용적률', type: [RegulationMetricLimitDto]})
  metrics: RegulationMetricLimitDto[]

  @ApiProperty({description: '대지 전체의 검토필요 사유', type: [String]})
  siteReasons: string[]

  @ApiProperty({
    description: '산출 엔진 버전',
    example: 'regulation-limits/1.0.0',
  })
  engineVersion: string
}
