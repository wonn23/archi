import type {LawSummary, LegalSearchResult} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'
import {LAW_STATUSES, type LawStatus} from '@/common/constants/law-statuses'

export class LawSummaryDto implements LawSummary {
  @ApiProperty({
    description: '법령일련번호(법제처 MST). 버전마다 다르다',
    example: '283743',
  })
  lawSerialNo: string

  @ApiProperty({description: '법령명', example: '주차장법'})
  name: string

  @ApiProperty({
    description: '법령 시점',
    enum: LAW_STATUSES,
    example: '현행',
  })
  status: LawStatus

  @ApiProperty({description: '법령 구분', example: '법률'})
  kindName: string

  @ApiProperty({description: '소관부처', example: '국토교통부'})
  ministryName: string

  @ApiProperty({description: '공포번호', example: '21413'})
  promulgationNo: string

  @ApiProperty({description: '제개정 구분', example: '일부개정'})
  revisionType: string

  @ApiProperty({description: '공포일자(YYYY-MM-DD)', example: '2026-02-27'})
  promulgationDate: string

  @ApiProperty({description: '시행일자(YYYY-MM-DD)', example: '2026-08-28'})
  effectiveDate: string

  @ApiProperty({
    description: '법제처 원문 주소',
    example: 'https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=283743&efYd=20260828',
  })
  sourceUrl: string
}

export class LawSearchResultDto implements LegalSearchResult<LawSummary> {
  @ApiProperty({description: '모든 쪽을 합친 전체 건수', example: 3})
  totalCount: number

  @ApiProperty({description: '이 쪽의 법령', type: [LawSummaryDto]})
  items: LawSummaryDto[]
}
