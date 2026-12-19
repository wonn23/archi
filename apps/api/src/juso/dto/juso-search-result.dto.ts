import {ApiProperty} from '@nestjs/swagger'
import type {JusoSearchResult} from '@archi/types'
import {JusoSearchItemDto} from './juso-search-item.dto'

export class JusoSearchResultDto implements JusoSearchResult {
  @ApiProperty({description: '총 검색 결과 수', example: 1})
  totalCount: number

  @ApiProperty({description: '현재 페이지 번호', example: 1})
  currentPage: number

  @ApiProperty({description: '페이지당 출력할 결과 수', example: 10})
  countPerPage: number

  @ApiProperty({
    description: '검색된 주소 목록',
    type: () => [JusoSearchItemDto],
  })
  items: JusoSearchItemDto[]
}
