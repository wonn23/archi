import {
  LINK_SORTS,
  type LinkSort,
} from '@/legal/law-open-api/constants/link-sorts'
import {
  RAW_FORMATS,
  type RawFormat,
} from '@/legal/law-open-api/constants/raw-formats'
import type {LinkedLawParams} from '@/legal/law-open-api/utils/law-linkage'
import {ApiPropertyOptional} from '@nestjs/swagger'
import {Type} from 'class-transformer'
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator'

export class LinkedLawRequestDto implements LinkedLawParams {
  @ApiPropertyOptional({
    description:
      '법령명 검색어(법제처 query). 없으면 자치법규와 연계된 모든 법령을 조회한다',
    example: '건축법',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  keyword?: string

  @ApiPropertyOptional({
    description: '검색 결과 페이지(법제처 page)',
    default: 1,
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  currentPage: number = 1

  @ApiPropertyOptional({
    description: '페이지 당 건수(법제처 display, 최대 100)',
    default: 20,
    example: 20,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize: number = 20

  @ApiPropertyOptional({
    description: `정렬(법제처 sort, 기본값 lasc)
    lasc: 법령 오름차순
    ldes: 법령 내림차순
    dasc: 공포일자 오름차순
    ddes: 공포일자 내림차순
    nasc: 공포번호 오름차순
    ndes: 공포번호 내림차순`,
    enum: LINK_SORTS,
    default: 'lasc',
  })
  @IsOptional()
  @IsIn(LINK_SORTS)
  sort: LinkSort = 'lasc'

  @ApiPropertyOptional({
    description: '원본 응답 형식(법제처 type)',
    enum: RAW_FORMATS,
    default: 'JSON',
  })
  @IsOptional()
  @IsIn(RAW_FORMATS)
  format: RawFormat = 'JSON'
}
