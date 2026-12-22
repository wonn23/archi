import type {
  HeightArticleSource,
  HeightArticleTopic,
  HeightRegulationArticle,
  HeightRegulations,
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
    description: '찾지 못한 것·확인이 필요한 것',
    type: [String],
    example: [],
  })
  notes: string[]
}
