import {ApiProperty} from '@nestjs/swagger'
import type {JusoSearchResult} from '@archi/types'
import {JusoSearchItemDto} from './juso-search-item.dto'

/** juso.go.kr 주소 검색 API 응답. 오류 코드·메시지(errorCode, errorMessage)는 오류 응답으로 바꿔 싣지 않는다. */
export class JusoSearchResultDto implements JusoSearchResult {
  @ApiProperty({description: '총 검색 결과 수', example: 1})
  totalCount: number

  @ApiProperty({description: '현재 페이지 번호', example: 1})
  currentPage: number

  @ApiProperty({description: '페이지당 출력할 결과 수', example: 10})
  countPerPage: number

  @ApiProperty({description: '검색된 주소 목록', type: () => [JusoSearchItemDto]})
  items: JusoSearchItemDto[]
}
