import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger'
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator'
import type {JusoSearchRequest} from '@archi/types'
import {Type} from 'class-transformer'

/**
 * juso.go.kr 주소 검색 API 요청. 승인키(confmKey)와 응답 형식(resultType)은 서버가 정하므로 받지 않는다.
 */
export class JusoSearchRequestDto implements JusoSearchRequest {
  @ApiProperty({description: '주소 검색어', example: '세종대로 209'})
  @IsString()
  @IsNotEmpty()
  keyword: string

  @ApiPropertyOptional({
    description: '현재 페이지 번호',
    default: 1,
    example: 1,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  currentPage: number

  @ApiPropertyOptional({
    description: '페이지당 출력할 결과 수(최대 100)',
    default: 10,
    example: 10,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  countPerPage: number

  @ApiPropertyOptional({
    description: '변동된 주소정보 포함 여부(Y 포함, N 제외)',
    enum: ['Y', 'N'],
    default: 'N',
  })
  @IsOptional()
  @IsIn(['Y', 'N'])
  hstryYn?: 'Y' | 'N'

  @ApiPropertyOptional({
    description:
      '정렬 방식. none은 정확도순, road는 도로명 포함 결과 우선, location은 지번 포함 결과 우선',
    enum: ['none', 'road', 'location'],
    default: 'none',
  })
  @IsOptional()
  @IsIn(['none', 'road', 'location'])
  firstSort?: 'none' | 'road' | 'location'

  @ApiPropertyOptional({
    description:
      '추가 항목(hstryYn, relJibun, hemdNm) 제공 여부(Y 제공, N 제외)',
    enum: ['Y', 'N'],
    default: 'N',
  })
  @IsOptional()
  @IsIn(['Y', 'N'])
  addInfoYn?: 'Y' | 'N'
}
