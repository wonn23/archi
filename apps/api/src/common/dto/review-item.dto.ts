import type {
  RegulationRuleVerificationStatus,
  ReviewApplicability,
  ReviewAuthorityLevel,
  ReviewDistrictPlan,
  ReviewItem,
  ReviewJudgment,
  ReviewJudgmentCase,
  ReviewSource,
} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'

const APPLICABILITY = [
  '해당',
  '해당없음',
  '적합',
  '부적합',
  '직접판단',
  '확인필요',
]

export class ReviewJudgmentCaseDto implements ReviewJudgmentCase {
  @ApiProperty({
    description: '경우의 이름',
    example: '일반상업지역(약 1,200㎡)',
  })
  label: string

  @ApiProperty({
    description: '이 경우의 적용 여부',
    enum: APPLICABILITY,
    example: '해당',
  })
  applicability: ReviewApplicability

  @ApiProperty({
    description: '이 경우의 값과 계산 요약',
    example: '200㎡ 이상(2,000㎡ × 10% = 200㎡)',
  })
  result: string
}

export class ReviewJudgmentDto implements ReviewJudgment {
  @ApiProperty({
    description: '화면을 보는 사람이 판단할 것',
    example: '어느 용도지역 기준으로 볼지',
  })
  question: string

  @ApiProperty({
    description: '경우별 결과. 시스템은 고르지 않는다',
    type: [ReviewJudgmentCaseDto],
  })
  cases: ReviewJudgmentCaseDto[]

  @ApiProperty({
    description: '참고 조문이나 설명',
    type: String,
    nullable: true,
    example: '건축법 제54조',
  })
  reference: string | null
}

export class ReviewSourceDto implements ReviewSource {
  @ApiProperty({
    description: '법령 단계',
    enum: ['법률', '시행령', '조례'],
    example: '조례',
  })
  authorityLevel: ReviewAuthorityLevel

  @ApiProperty({
    description: '관할 지자체 또는 전국',
    example: '경상북도 김천시',
  })
  jurisdiction: string

  @ApiProperty({description: '법령·조례명', example: '김천시 건축 조례'})
  sourceTitle: string

  @ApiProperty({description: '조문', example: '제29조제1항부터 제4항까지'})
  sourceArticle: string

  @ApiProperty({
    description: '원문 주소',
    example: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2098025',
  })
  sourceUrl: string

  @ApiProperty({description: '시행일', example: '2025-12-26'})
  effectiveFrom: string

  @ApiProperty({
    description: '기준 요약',
    type: [String],
    example: ['면적: 대지면적의 5% 이상'],
  })
  summary: string[]

  @ApiProperty({description: '조문 원문'})
  sourceText: string

  @ApiProperty({
    description: '검증 상태',
    enum: ['초안', '원문대조', '승인', '폐기'],
    example: '원문대조',
  })
  verificationStatus: RegulationRuleVerificationStatus
}

export class ReviewDistrictPlanDto implements ReviewDistrictPlan {
  @ApiProperty({description: '지구단위계획구역인지', example: true})
  inDistrictPlanArea: boolean

  @ApiProperty({description: '확인할 것'})
  message: string
}

/** 모든 검토 항목이 함께 쓰는 응답. */
export class ReviewItemDto implements ReviewItem {
  @ApiProperty({description: '항목 키', example: 'open-space'})
  key: string

  @ApiProperty({description: '분류', example: '대지및배치'})
  category: string

  @ApiProperty({description: '항목명', example: '공개공지'})
  title: string

  @ApiProperty({
    description:
      '의무가 있는지. 설계값이 기준을 지키는지는 뜻하지 않는다. 적합·부적합은 건물 용도처럼 허용되는지를 보는 항목에만 쓴다. 직접판단은 해석에 따라 갈리는 경우, 확인필요는 자료가 없는 경우다',
    enum: APPLICABILITY,
    example: '해당',
  })
  applicability: ReviewApplicability

  @ApiProperty({
    description: '접힌 상태에서 보여 줄 핵심 값',
    type: String,
    nullable: true,
    example: '292.98㎡ 이상',
  })
  headline: string | null

  @ApiProperty({
    description: '최종 기준',
    type: [String],
    example: ['2개소 이내로 설치'],
  })
  conclusions: string[]

  @ApiProperty({
    description: '반올림하지 않은 계산식',
    type: String,
    nullable: true,
    example: '5,859.6㎡ × 5% = 292.98㎡',
  })
  calculation: string | null

  @ApiProperty({description: '근거 조문', type: [ReviewSourceDto]})
  legalBasis: ReviewSourceDto[]

  @ApiProperty({
    description: '지구단위계획구역 안내. 구역이 아니면 null',
    type: ReviewDistrictPlanDto,
    nullable: true,
  })
  districtPlan: ReviewDistrictPlanDto | null

  @ApiProperty({description: '직접 판단할 것', type: [ReviewJudgmentDto]})
  judgments: ReviewJudgmentDto[]

  @ApiProperty({description: '확인필요 사유', type: [String], example: []})
  reasons: string[]

  @ApiProperty({
    description: '상태를 바꾸지 않는 안내',
    type: [String],
    example: ['주차장 면적을 포함한 연면적으로 계산함(10,000㎡).'],
  })
  notices: string[]

  @ApiProperty({
    description: '사람이 원문과 대조하지 않은 초안 규칙을 썼는지',
    required: false,
    example: true,
  })
  usesDraftRules?: boolean
}
