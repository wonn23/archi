import type {BuildingUseReviewQuery} from '@archi/types'
import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger'
import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  Matches,
  MaxLength,
} from 'class-validator'

const POSITIVE_DECIMAL = /^(?!0+(\.0+)?$)\d{1,9}(\.\d{1,4})?$/

/** 건물 용도 적합 검토 요청. */
export class BuildingUseReviewQueryDto implements BuildingUseReviewQuery {
  @ApiProperty({
    description: '필지고유번호(PNU, 19자리)',
    example: '4715010500102980003',
  })
  @Matches(/^\d{19}$/, {message: 'PNU는 19자리 숫자여야 합니다'})
  pnu: string

  @ApiProperty({
    description: '건축물 용도(건축법 시행령 별표 1의 분류나 세부 용도)',
    example: '일반음식점',
  })
  @IsNotEmpty({message: '건축물 용도를 입력해야 합니다'})
  @MaxLength(32, {message: '건축물 용도는 32자 이내여야 합니다'})
  buildingUse: string

  @ApiPropertyOptional({
    description:
      '해당 용도로 쓰는 바닥면적의 합계(㎡). 주차장 면적을 뺀다. 없으면 면적에 따라 결과가 달라지는지 알려 준다',
    example: '800',
  })
  @IsOptional()
  @Matches(POSITIVE_DECIMAL, {
    message: '바닥면적은 0보다 큰 숫자(㎡, 소수점 넷째 자리까지)여야 합니다',
  })
  floorArea?: string

  @ApiPropertyOptional({
    description:
      '지상 층수. 4층 이하만 건축할 수 있는 용도지역에서 쓴다. 없으면 층수에 따라 결과가 달라지는지 알려 준다',
    example: '5',
  })
  @IsOptional()
  @Matches(/^[1-9]\d{0,2}$/, {
    message: '지상 층수는 1 이상 999 이하의 정수여야 합니다',
  })
  groundFloors?: string

  @ApiPropertyOptional({
    description: '대지면적(㎡). 없으면 토지대장 면적을 쓴다',
    example: '5859.6',
  })
  @IsOptional()
  @Matches(POSITIVE_DECIMAL, {
    message: '대지면적은 0보다 큰 숫자(㎡, 소수점 넷째 자리까지)여야 합니다',
  })
  siteArea?: string

  @ApiPropertyOptional({
    description: '법규 기준일(YYYY-MM-DD). 없으면 오늘(한국 시간)이다.',
    example: '2026-12-24',
  })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: '기준일은 YYYY-MM-DD 형식이어야 합니다',
  })
  @IsDateString({strict: true}, {message: '기준일이 올바른 날짜가 아닙니다'})
  referenceDate?: string
}
