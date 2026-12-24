import {isProvided} from '@/common/utils/is-provided'
import {LawDetailParams} from '@/legal/law-open-api/utils/law'
import {ApiPropertyOptional} from '@nestjs/swagger'
import {IsNotEmpty, IsOptional, Matches, ValidateIf} from 'class-validator'

// 본문 조회는 lawSerialNo와 effectiveDate 둘 다, 또는 lawId가 있어야 한다.
// 법제처는 MST만 받으면 조회하지 못하고, 시행일자는 그 버전의 시행일자와 정확히 같아야 한다.
// 세 값은 모두 선택으로 받고, 아래 조건으로 필요한 조합이 갖춰졌는지 검증한다. 값이 있으면 형식은 항상 검증한다

export class LawDetailDto implements LawDetailParams {
  @ApiPropertyOptional({
    description:
      '법령일련번호(법제처 MST). 법령 버전마다 다르다. effectiveDate와 함께 입력한다. 없으면 lawId가 필수다',
    example: '288701',
  })
  @ValidateIf(
    ({lawSerialNo, lawId}: LawDetailDto) =>
      isProvided(lawSerialNo) || !isProvided(lawId),
  )
  @Matches(/^\d+$/, {
    message: 'lawSerialNo(숫자)와 effectiveDate, 또는 lawId를 입력해야 합니다',
  })
  lawSerialNo?: string

  @ApiPropertyOptional({
    description:
      '법령 ID. lawSerialNo가 없으면 필수. effectiveDate 없이 주면 현행 버전을 조회한다',
    example: '001823',
  })
  @ValidateIf(
    ({lawSerialNo, lawId}: LawDetailDto) =>
      isProvided(lawId) || !isProvided(lawSerialNo),
  )
  @IsNotEmpty({
    message: 'lawSerialNo가 없으면 lawId가 필요합니다',
  })
  lawId?: string

  @ApiPropertyOptional({
    description:
      '그 버전의 시행일자(YYYYMMDD). 기준일이 아니라 법령 목록의 시행일자와 정확히 같아야 한다. lawSerialNo와 함께라면 필수',
    example: '20261112',
  })
  @ValidateIf(
    ({lawSerialNo, effectiveDate}: LawDetailDto) =>
      isProvided(effectiveDate) || isProvided(lawSerialNo),
  )
  @Matches(/^\d{8}$/, {
    message:
      'effectiveDate는 YYYYMMDD 형식이어야 하고, lawSerialNo와 함께 입력해야 합니다',
  })
  effectiveDate?: string

  @ApiPropertyOptional({
    description:
      '조 번호 6자리(조 4자리 + 가지번호 2자리). 제2조는 000200, 제2조의2는 000202. 없으면 법령 전체를 조회한다',
    example: '000200',
  })
  @IsOptional()
  @Matches(/^\d{6}$/, {message: 'articleNumber는 6자리 숫자여야 합니다'})
  articleNumber?: string
}
