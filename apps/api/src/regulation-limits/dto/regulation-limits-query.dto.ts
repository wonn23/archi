import type {RegulationLimitsQuery} from '@archi/types'
import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger'
import {IsDateString, IsOptional, Matches} from 'class-validator'

/** 법정 한도 조회 요청. */
export class RegulationLimitsQueryDto implements RegulationLimitsQuery {
  @ApiProperty({
    description: '필지고유번호(PNU, 19자리)',
    example: '4715010500102980003',
  })
  @Matches(/^\d{19}$/, {message: 'PNU는 19자리 숫자여야 합니다'})
  pnu: string

  @ApiPropertyOptional({
    description: '법규 기준일(YYYY-MM-DD). 없으면 오늘(한국 시간)이다.',
    example: '2026-12-17',
  })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: '기준일은 YYYY-MM-DD 형식이어야 합니다',
  })
  @IsDateString({strict: true}, {message: '기준일이 올바른 날짜가 아닙니다'})
  referenceDate?: string
}
