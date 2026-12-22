import type {ParkingRequirementQuery} from '@archi/types'
import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger'
import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  Matches,
  MaxLength,
} from 'class-validator'

const POSITIVE_DECIMAL = /^(?!0+(\.0+)?$)\d{1,9}(\.\d{1,4})?$/

/** 부설주차장 최소 대수 산출 요청. */
export class ParkingRequirementQueryDto implements ParkingRequirementQuery {
  @ApiProperty({
    description: '필지고유번호(PNU, 19자리)',
    example: '4715010500102980003',
  })
  @Matches(/^\d{19}$/, {message: 'PNU는 19자리 숫자여야 합니다'})
  pnu: string

  @ApiProperty({
    description: '건축물 용도(건축법 시행령 별표 1의 분류나 세부 용도)',
    example: '공공업무시설',
  })
  @IsNotEmpty({message: '건축물 용도를 입력해야 합니다'})
  @MaxLength(32, {message: '건축물 용도는 32자 이내여야 합니다'})
  buildingUse: string

  @ApiProperty({
    description:
      '시설면적(㎡). 공용면적을 포함한 바닥면적 합계에서 주차를 위한 시설의 바닥면적을 뺀 값',
    example: '1000',
  })
  @Matches(POSITIVE_DECIMAL, {
    message: '시설면적은 0보다 큰 숫자(㎡, 소수점 넷째 자리까지)여야 합니다',
  })
  facilityAreaSqm: string

  @ApiPropertyOptional({
    description: '법규 기준일(YYYY-MM-DD). 없으면 오늘(한국 시간)이다.',
    example: '2026-12-23',
  })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: '기준일은 YYYY-MM-DD 형식이어야 합니다',
  })
  @IsDateString({strict: true}, {message: '기준일이 올바른 날짜가 아닙니다'})
  referenceDate?: string
}
