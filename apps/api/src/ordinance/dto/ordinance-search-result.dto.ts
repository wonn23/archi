import type {LegalSearchResult, OrdinanceSummary} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'

export class OrdinanceSummaryDto implements OrdinanceSummary {
  @ApiProperty({
    description: '자치법규일련번호(법제처 MST). 버전마다 다르다',
    example: '2152155',
  })
  ordinanceSerialNo: string

  @ApiProperty({
    description: '자치법규명',
    example: '서울특별시 강남구 주차장 설치 및 관리 조례',
  })
  name: string

  @ApiProperty({description: '자치법규 종류', example: '조례'})
  kindName: string

  @ApiProperty({description: '지자체', example: '서울특별시 강남구'})
  localGovernmentName: string

  @ApiProperty({description: '공포번호', example: '2126'})
  promulgationNo: string

  @ApiProperty({description: '제개정 구분', example: '일부개정'})
  revisionType: string

  @ApiProperty({description: '공포일자(YYYY-MM-DD)', example: '2026-07-16'})
  promulgationDate: string

  @ApiProperty({description: '시행일자(YYYY-MM-DD)', example: '2026-07-16'})
  effectiveDate: string

  @ApiProperty({
    description: '법제처 원문 주소',
    example: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2152155',
  })
  sourceUrl: string
}

export class OrdinanceSearchResultDto implements LegalSearchResult<OrdinanceSummary> {
  @ApiProperty({description: '모든 쪽을 합친 전체 건수', example: 5})
  totalCount: number

  @ApiProperty({description: '이 쪽의 자치법규', type: [OrdinanceSummaryDto]})
  items: OrdinanceSummaryDto[]
}
