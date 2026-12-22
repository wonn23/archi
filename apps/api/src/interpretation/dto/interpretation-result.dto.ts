import type {
  InterpretationDocument,
  InterpretationSummary,
  LegalSearchResult,
} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'

export class InterpretationSummaryDto implements InterpretationSummary {
  @ApiProperty({description: '법령해석례일련번호', example: '313167'})
  interpretationId: string

  @ApiProperty({
    description: '안건명',
    example:
      '건설교통부 - 「국토의 계획 및 이용에 관한 법률 시행령」 별표 4 제1호나목 관련',
  })
  title: string

  @ApiProperty({description: '안건번호', example: '07-0430'})
  caseNo: string

  @ApiProperty({description: '질의기관', example: '건설교통부'})
  inquirer: string

  @ApiProperty({description: '회신기관', example: '법제처'})
  responder: string

  @ApiProperty({
    description: '회신일자(YYYY-MM-DD). 법제처가 주지 않으면 null',
    type: String,
    nullable: true,
    example: '2008-01-18',
  })
  repliedDate: string | null

  @ApiProperty({
    description: '법제처 원문 주소',
    example: 'https://www.law.go.kr/LSW/expcInfoP.do?expcSeq=313167',
  })
  sourceUrl: string
}

export class InterpretationSearchResultDto implements LegalSearchResult<InterpretationSummary> {
  @ApiProperty({description: '모든 쪽을 합친 전체 건수', example: 17})
  totalCount: number

  @ApiProperty({
    description: '이 쪽의 법령해석례',
    type: [InterpretationSummaryDto],
  })
  items: InterpretationSummaryDto[]
}

export class InterpretationDocumentDto
  extends InterpretationSummaryDto
  implements InterpretationDocument
{
  @ApiProperty({
    description: '질의요지',
    example: '주차장으로 사용되는 피로티 부분이 층수 산정에 포함되는지?',
  })
  question: string

  @ApiProperty({
    description: '회답',
    example: '1층도 층수에 포함됩니다.',
  })
  answer: string

  @ApiProperty({
    description: '이유',
    example: '「건축법」이 적용되어야 할 것인바, …',
  })
  reason: string
}
