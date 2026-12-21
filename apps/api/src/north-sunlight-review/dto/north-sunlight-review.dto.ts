import type {
  NorthSunlightApplicability,
  NorthSunlightEvidence,
  NorthSunlightReview,
  NorthSunlightVerdict,
  RegulationRuleVerificationStatus,
} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'

const VERDICTS: NorthSunlightVerdict[] = ['COMPLIANT', 'NON_COMPLIANT', 'NEEDS_REVIEW', 'NOT_APPLICABLE']
const VERDICT_DESCRIPTION = 'COMPLIANT 적합, NON_COMPLIANT 부적합, NEEDS_REVIEW 검토필요, NOT_APPLICABLE 해당없음'

/** 판정에 쓴 조문 하나. */
export class NorthSunlightEvidenceDto implements NorthSunlightEvidence {
  @ApiProperty({description: '조문 레코드 ID', example: '12'})
  clauseId: string

  @ApiProperty({
    description: 'LIMIT 한도, ALT_LIMIT 조건부 다른 한도, EXEMPT 적용 제외',
    enum: ['LIMIT', 'ALT_LIMIT', 'EXEMPT'],
    example: 'LIMIT',
  })
  kind: string

  @ApiProperty({description: '관할', example: '경상북도 김천시'})
  jurisdiction: string

  @ApiProperty({description: '조례명', example: '김천시 건축 조례'})
  ordinanceTitle: string

  @ApiProperty({description: '조·항·호', example: '제36조제1항'})
  article: string

  @ApiProperty({description: '시행일', example: '2025-12-26'})
  effectiveFrom: string

  @ApiProperty({description: '원문', example: '① 법 제61조제1항과 영 제86조제1항에 따라 …'})
  sourceText: string

  @ApiProperty({
    description: '원문 주소',
    example: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2098025',
  })
  sourceUrl: string

  @ApiProperty({
    description: '검증 상태(DRAFT 자동 추출, SOURCE_CHECKED 원문 대조, APPROVED 실무자 승인)',
    enum: ['DRAFT', 'SOURCE_CHECKED', 'APPROVED', 'REJECTED'],
    example: 'SOURCE_CHECKED',
  })
  verificationStatus: RegulationRuleVerificationStatus

  @ApiProperty({description: 'MUST 하여야 한다, MAY 할 수 있다', enum: ['MUST', 'MAY'], example: 'MUST'})
  obligation: string

  @ApiProperty({
    description: 'APPLIES 적용, NOT_APPLICABLE 미적용, UNKNOWN 사실 확인 필요',
    enum: ['APPLIES', 'NOT_APPLICABLE', 'UNKNOWN'],
    example: 'APPLIES',
  })
  applicability: NorthSunlightApplicability

  @ApiProperty({description: '적용 여부의 사유', example: '대지가 주거지역이라 적용합니다'})
  applicabilityReason: string

  @ApiProperty({
    description: '기준 문장',
    type: [String],
    example: ['높이 10m 이하 부분: 1.5m 이상', '높이 10m 초과 부분: 높이의 1/2 이상'],
  })
  criteria: string[]

  @ApiProperty({
    description: '계산식. 계산하지 않은 조문은 null',
    example: '14m × 1/2 = 7m → 필요 7m, 실제 6m',
    nullable: true,
    type: String,
  })
  calculation: string | null
}

/** 정북 일조 높이제한 판정 결과. */
export class NorthSunlightReviewDto implements NorthSunlightReview {
  @ApiProperty({description: VERDICT_DESCRIPTION, enum: VERDICTS, example: 'NON_COMPLIANT'})
  verdict: NorthSunlightVerdict

  @ApiProperty({
    description: '근거가 원문 대조 전이라 검토필요로 둘 때 그 근거로 계산한 잠정 판정. 아니면 null',
    enum: VERDICTS,
    example: null,
    nullable: true,
  })
  provisionalVerdict: NorthSunlightVerdict | null

  @ApiProperty({description: '법규 기준일', example: '2026-12-21'})
  referenceDate: string

  @ApiProperty({description: '조문을 고른 관할', example: '경상북도 김천시', nullable: true, type: String})
  jurisdiction: string | null

  @ApiProperty({description: '대지의 용도지역', type: [String], example: ['제2종일반주거지역']})
  zoningDistricts: string[]

  @ApiProperty({description: '건축물 최고 높이(m)', example: '14'})
  buildingHeightM: string

  @ApiProperty({description: '정북 경계까지 실제 거리(m)', example: '6'})
  actualDistanceM: string

  @ApiProperty({description: '필요 이격거리(m)', example: '7', nullable: true, type: String})
  requiredDistanceM: string | null

  @ApiProperty({
    description: '실제 거리에서 지을 수 있는 최고 높이(m). 제한이 없으면 null',
    example: '12',
    nullable: true,
    type: String,
  })
  maxHeightAtDistanceM: string | null

  @ApiProperty({description: '근거 조문', type: [NorthSunlightEvidenceDto]})
  evidence: NorthSunlightEvidenceDto[]

  @ApiProperty({description: '검토필요·해당없음의 사유', type: [String], example: []})
  reasons: string[]

  @ApiProperty({
    description: '판정을 바꾸지 않는 참고 안내',
    type: [String],
    example: ['김천시 건축 조례 제36조제1항는 2026-11-10 삭제된 건축법 시행령 제86조제1항을 인용합니다'],
  })
  notices: string[]
}
