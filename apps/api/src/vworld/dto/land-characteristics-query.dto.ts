import type {LandCharacteristicsQuery} from '@archi/types'
import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger'
import {IsOptional, Matches} from 'class-validator'

/** 토지특성 조회 요청. */
export class LandCharacteristicsQueryDto implements LandCharacteristicsQuery {
  // 브이월드는 8자리 이상 앞자리 검색도 받지만, 여러 필지가 섞이지 않도록 한 필지만 받는다.
  @ApiProperty({description: '필지고유번호(PNU, 19자리)', example: '2629010600111700002'})
  @Matches(/^\d{19}$/, {message: 'PNU는 19자리 숫자여야 합니다'})
  pnu: string

  @ApiPropertyOptional({
    description: '기준연도(YYYY). 없으면 가장 최근 연도의 기록을 돌려준다.',
    example: '2026',
  })
  @IsOptional()
  @Matches(/^\d{4}$/, {message: '기준연도는 4자리 숫자여야 합니다'})
  stdrYear?: string
}
