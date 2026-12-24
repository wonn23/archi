import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger'
import {Type} from 'class-transformer'
import {IsIn, IsInt, IsOptional, IsString, Max, Min} from 'class-validator'
import type {InterpretationSearchParams} from '@/legal/law-open-api/utils/interpretation'

export const INTERPRETATION_SEARCH_SCOPES = ['LAW_NAME', 'BODY'] as const

export type InterpretationSearchScope =
  (typeof INTERPRETATION_SEARCH_SCOPES)[number]

export class InterpretationSearchRequestDto implements InterpretationSearchParams {
  @ApiProperty({description: '검색어', example: '층수'})
  @IsString()
  keyword: string

  @ApiPropertyOptional({
    description: `검색 범위. 법령·자치법규 검색과 같은 값을 쓴다
    LAW_NAME: 안건명(기본값)
    BODY: 본문검색`,
    enum: INTERPRETATION_SEARCH_SCOPES,
    default: 'LAW_NAME',
  })
  @IsOptional()
  @IsIn(INTERPRETATION_SEARCH_SCOPES)
  searchScope: InterpretationSearchScope = 'LAW_NAME'

  @ApiProperty({description: '검색 결과 페이지', default: 1, example: 1})
  @Type(() => Number)
  @IsInt()
  @Min(1)
  currentPage: number = 1

  @ApiProperty({
    description: '페이지 당 출력할 검색된 결과 수(최대 100)',
    default: 20,
    example: 20,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize: number = 20
}
