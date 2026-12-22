import type {NorthSunlightReviewQuery} from '@archi/types'
import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger'
import {IsDateString, IsOptional, Matches, MaxLength} from 'class-validator'

const POSITIVE_DECIMAL = /^(?!0+(\.0+)?$)\d+(\.\d+)?$/
const DECIMAL = /^\d+(\.\d+)?$/

/** 정북 일조 높이제한 판정 요청. */
export class NorthSunlightReviewQueryDto implements NorthSunlightReviewQuery {
  @ApiProperty({description: '필지고유번호(PNU, 19자리)', example: '4715010500102980003'})
  @Matches(/^\d{19}$/, {message: 'PNU는 19자리 숫자여야 합니다'})
  pnu: string

  @ApiPropertyOptional({
    description: '법규 기준일(YYYY-MM-DD). 없으면 오늘(한국 시간)이다.',
    example: '2026-12-21',
  })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {message: '기준일은 YYYY-MM-DD 형식이어야 합니다'})
  @IsDateString({strict: true}, {message: '기준일이 올바른 날짜가 아닙니다'})
  referenceDate?: string

  @ApiProperty({description: '건축물 최고 높이(m)', example: '14'})
  @Matches(POSITIVE_DECIMAL, {message: '건축물 높이는 0보다 큰 숫자(m)여야 합니다'})
  buildingHeightM: string

  @ApiProperty({
    description: '건축물에서 정북방향 인접대지경계선까지 가장 가까운 거리(m)',
    example: '6',
  })
  @Matches(DECIMAL, {message: '정북 경계까지 거리는 0 이상의 숫자(m)여야 합니다'})
  northBoundaryDistanceM: string

  @ApiPropertyOptional({description: '층수. 면제 조건(2층 이하 등)에 쓴다', example: '4'})
  @IsOptional()
  @Matches(/^[1-9]\d*$/, {message: '층수는 1 이상의 정수여야 합니다'})
  floors?: string

  @ApiPropertyOptional({
    description: '건축물 용도(예: 단독주택, 다세대주택, 아파트). 아파트·공동주택 단서에 쓴다',
    example: '다세대주택',
  })
  @IsOptional()
  @MaxLength(32, {message: '건축물 용도는 32자 이내여야 합니다'})
  buildingUse?: string
}
