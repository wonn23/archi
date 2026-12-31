import type {ChatAnswer, ChatSource} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'

export class ChatSourceDto implements ChatSource {
  @ApiProperty({description: '답변 글의 [1] 같은 표시와 같은 번호', example: 1})
  number: number

  @ApiProperty({description: '법 이름', example: '김천시 도시계획 조례'})
  lawName: string

  @ApiProperty({description: '조·별표 번호', example: '제64조'})
  path: string

  @ApiProperty({description: '조·별표 제목'})
  title: string

  @ApiProperty({description: 'AI에 보낸 조문 글'})
  content: string

  @ApiProperty({description: '법제처 원문 주소'})
  sourceUrl: string
}

export class ChatAnswerDto implements ChatAnswer {
  @ApiProperty({description: '답변. 근거 번호를 [1]처럼 적는다'})
  answer: string

  @ApiProperty({
    description:
      '답변에 번호가 적힌 근거. 비어 있으면 근거를 들지 못한 답변이다',
    type: [ChatSourceDto],
  })
  sources: ChatSourceDto[]

  @ApiProperty({
    description:
      '답변에 적혔지만 AI에 보낸 조문에는 없는 조·별표 번호. AI가 지어냈을 수 있다',
    type: [String],
  })
  unverifiedReferences: string[]

  @ApiProperty({
    description: '질문과 함께 AI에 알려 준 대지와 건축계획',
    type: [String],
    example: ['용도지역: 제2종일반주거지역', '건물 용도: 다세대주택'],
  })
  siteFacts: string[]

  @ApiProperty({description: '답변을 만든 모델'})
  model: string
}
