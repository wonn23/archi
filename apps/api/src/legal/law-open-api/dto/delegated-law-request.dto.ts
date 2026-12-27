import {isProvided} from '@/common/utils/is-provided'
import {
  RAW_FORMATS,
  type RawFormat,
} from '@/legal/law-open-api/constants/raw-formats'
import type {DelegatedLawParams} from '@/legal/law-open-api/utils/law-linkage'
import {ApiPropertyOptional} from '@nestjs/swagger'
import {IsIn, IsOptional, Matches, ValidateIf} from 'class-validator'

// lawId와 lawSerialNo 중 하나는 있어야 한다. 값이 있으면 형식은 항상 검증한다
export class DelegatedLawRequestDto implements DelegatedLawParams {
  @ApiPropertyOptional({
    description:
      '법령ID(법제처 ID). 현행 버전을 조회한다. lawSerialNo가 없으면 필수다. 건축법 001823, 건축법 시행령 002118',
    example: '001823',
  })
  @ValidateIf(
    ({lawId, lawSerialNo}: DelegatedLawRequestDto) =>
      isProvided(lawId) || !isProvided(lawSerialNo),
  )
  @Matches(/^\d+$/, {
    message: 'lawId(숫자) 또는 lawSerialNo를 입력해야 합니다',
  })
  lawId?: string

  @ApiPropertyOptional({
    description:
      '법령일련번호(법제처 MST). 법령 버전마다 다르다. lawId가 없으면 필수다',
  })
  @ValidateIf(({lawSerialNo}: DelegatedLawRequestDto) =>
    isProvided(lawSerialNo),
  )
  @Matches(/^\d+$/, {message: 'lawSerialNo는 숫자여야 합니다'})
  lawSerialNo?: string

  @ApiPropertyOptional({
    description:
      '원본 응답 형식(법제처 type). JSON은 한 위임정보에 여러 법령이 있으면 법령명과 조문을 따로 배열로 묶어, 어느 조문이 어느 법령의 것인지는 XML의 순서로만 알 수 있다',
    enum: RAW_FORMATS,
    default: 'JSON',
  })
  @IsOptional()
  @IsIn(RAW_FORMATS)
  format: RawFormat = 'JSON'
}
