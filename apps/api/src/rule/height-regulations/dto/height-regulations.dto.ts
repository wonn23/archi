import type {
  BuildingOrdinanceClauseKind,
  HeightArticleSource,
  HeightArticleTopic,
  HeightRegulationArticle,
  HeightRegulationClause,
  HeightRegulations,
  RegulationRuleVerificationStatus,
} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'

const SOURCES: HeightArticleSource[] = ['LAW', 'DECREE', 'ORDINANCE']
const TOPICS: HeightArticleTopic[] = [
  'STREET_BLOCK',
  'SUNLIGHT',
  'HEIGHT_FLOOR',
  'RELAXATION',
  'SPECIAL',
  'RELATED',
]

/** 층수·높이와 관련해 찾은 조문 하나. */
export class HeightRegulationArticleDto implements HeightRegulationArticle {
  @ApiProperty({
    description: '조문을 정한 단계(LAW 법률, DECREE 시행령, ORDINANCE 조례)',
    enum: SOURCES,
    example: 'ORDINANCE',
  })
  source: HeightArticleSource

  @ApiProperty({description: '법령명·조례명', example: '서울특별시 건축 조례'})
  title: string

  @ApiProperty({description: '조 번호', example: '제33조'})
  article: string

  @ApiProperty({
    description: '조 제목',
    example: '가로구역별 건축물 높이 제한',
  })
  articleTitle: string

  @ApiProperty({
    description: '조문 본문(항·호 포함). 원문 그대로다.',
    example: '시장이 도시관리를 위하여 법 제60조제2항에 따라 정하는 …',
  })
  text: string

  @ApiProperty({
    description:
      '조문이 다루는 내용(STREET_BLOCK 가로구역별 높이, SUNLIGHT 일조 높이, HEIGHT_FLOOR 그 밖의 높이·층수, RELAXATION 완화, SPECIAL 특례, RELATED 본문 인용으로 찾은 조)',
    enum: TOPICS,
    example: 'STREET_BLOCK',
  })
  topic: HeightArticleTopic

  @ApiProperty({
    description: '이 조문을 찾은 이유',
    type: [String],
    example: ['조 제목에 "가로구역" 포함'],
  })
  matchedBy: string[]

  @ApiProperty({
    description:
      '법제처에서 지금 받지 못해 저장해 둔 조문을 쓴 경우, 그 조문을 받은 날짜(YYYY-MM-DD). 지금 받은 조문이면 null',
    example: null,
    nullable: true,
    type: String,
  })
  storedAt: string | null
}

/** 미리 모아 둔 조례 조문 가운데 대지에 맞는 것. */
export class HeightRegulationClauseDto implements HeightRegulationClause {
  @ApiProperty({description: '조문 ID', example: '1161'})
  id: string

  @ApiProperty({description: '조례명', example: '김천시 도시계획 조례'})
  title: string

  @ApiProperty({description: '공포번호', example: '1914'})
  promulgationNo: string

  @ApiProperty({
    description: '이 조문을 확인한 조례 버전의 시행일(YYYY-MM-DD)',
    example: '2025-12-31',
  })
  effectiveFrom: string

  @ApiProperty({
    description: '조·항·호 또는 별표',
    example: '제42조제1호',
  })
  article: string

  @ApiProperty({description: '제한 항목', example: '최고층수'})
  metric: string

  @ApiProperty({
    description: '조문의 종류. 조건부한도는 조건이 맞을 때만 적용한다',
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

  @ApiProperty({
    description: '조문이 정한 층수 상한. 정하지 않았으면 null',
    type: String,
    nullable: true,
    example: '3',
  })
  maxFloors: string | null

  @ApiProperty({
    description: '조문이 정한 높이 상한(m). 정하지 않았으면 null',
    type: String,
    nullable: true,
    example: null,
  })
  maxHeightM: string | null

  @ApiProperty({
    description: '조문 원문',
    example: '자연경관지구 : 3층 또는 12미터 이하',
  })
  text: string

  @ApiProperty({
    description: '출처 원문 URL',
    example: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2102673',
  })
  sourceUrl: string

  @ApiProperty({
    description: '검증 상태(초안은 사람이 원문과 대조하기 전이다)',
    enum: ['초안', '원문대조', '승인', '폐기'],
    example: '초안',
  })
  verificationStatus: RegulationRuleVerificationStatus

  @ApiProperty({
    description: '이 대지에 맞는다고 본 이유',
    type: [String],
    example: ['대지의 용도지역: 제1종일반주거지역'],
  })
  matchedBy: string[]

  @ApiProperty({
    description: '조문을 모을 때 남긴 말',
    example: null,
    nullable: true,
    type: String,
  })
  note: string | null
}

/** 찾은 건축 조례의 이름·시행일·공포번호. */
export class HeightRegulationOrdinanceDto {
  @ApiProperty({description: '조례명', example: '서울특별시 건축 조례'})
  title: string

  @ApiProperty({description: '시행일(YYYY-MM-DD)', example: '2026-11-12'})
  effectiveFrom: string

  @ApiProperty({description: '공포번호', example: '10170'})
  promulgationNo: string
}

/** 대지에 관련된 층수·높이 조문 조회 응답. */
export class HeightRegulationsDto implements HeightRegulations {
  @ApiProperty({description: '필지고유번호', example: '1111010100100010000'})
  pnu: string

  @ApiProperty({
    description: '법정동명. 못 가져오면 null',
    example: '서울특별시 종로구 청운동',
    nullable: true,
    type: String,
  })
  address: string | null

  @ApiProperty({
    description: '건축 조례를 찾은 지자체. 찾지 못하면 null',
    example: '서울특별시',
    nullable: true,
    type: String,
  })
  jurisdiction: string | null

  @ApiProperty({
    description: '찾은 건축 조례. 찾지 못하면 null',
    nullable: true,
    type: HeightRegulationOrdinanceDto,
  })
  ordinance: HeightRegulationOrdinanceDto | null

  @ApiProperty({
    description: '건축법·시행령에서 찾은 층수·높이 조문',
    type: [HeightRegulationArticleDto],
  })
  laws: HeightRegulationArticleDto[]

  @ApiProperty({
    description: '건축 조례에서 찾은 층수·높이 조문(내용별, 조 번호 순)',
    type: [HeightRegulationArticleDto],
  })
  ordinanceArticles: HeightRegulationArticleDto[]

  @ApiProperty({
    description:
      '미리 모아 둔 조례 조문 중 대지의 지자체·용도지역·지구에 맞는 것. ordinanceArticles에 이미 있는 조는 뺀다.',
    type: [HeightRegulationClauseDto],
  })
  collectedClauses: HeightRegulationClauseDto[]

  @ApiProperty({
    description:
      '이번에 받지 못한 것. 비어 있지 않으면 일부 조문이 빠졌거나 저장해 둔 조문이다.',
    type: [String],
    example: [],
  })
  failures: string[]

  @ApiProperty({
    description:
      '공포·시행 순서가 엇갈려 원문 대조가 필요한 경우의 안내. 기존 notes에도 포함된다.',
    type: String,
    required: false,
  })
  ordinanceReviewNote?: string

  @ApiProperty({
    description: '찾지 못한 것·확인이 필요한 것과 조문 검색 범위',
    type: [String],
    example: [],
  })
  notes: string[]

  @ApiProperty({
    description: '사람이 원문과 대조하지 않은 초안 규칙을 썼는지',
    required: false,
    example: true,
  })
  usesDraftRules?: boolean
}
