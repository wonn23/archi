import {isProvided} from '@/common/utils/is-provided'
import type {AdministrativeRuleDetailParams} from '@/law-open-api/utils/administrative-rule'
import {ApiPropertyOptional} from '@nestjs/swagger'
import {Matches, ValidateIf} from 'class-validator'

const MESSAGE =
  'administrativeRuleSerialNo와 administrativeRuleId 중 하나는 있어야 하고, 숫자여야 합니다'

export class AdministrativeRuleDetailDto implements AdministrativeRuleDetailParams {
  @ApiPropertyOptional({
    description:
      '행정규칙일련번호(법제처 ID). 그 버전의 본문을 조회한다. administrativeRuleId가 없으면 필수',
    example: '2100000252038',
  })
  @ValidateIf(
    ({
      administrativeRuleSerialNo,
      administrativeRuleId,
    }: AdministrativeRuleDetailDto) =>
      isProvided(administrativeRuleSerialNo) ||
      !isProvided(administrativeRuleId),
  )
  @Matches(/^\d+$/, {message: MESSAGE})
  administrativeRuleSerialNo?: string

  @ApiPropertyOptional({
    description:
      '행정규칙ID(법제처 LID). 현행 버전의 본문을 조회한다. administrativeRuleSerialNo를 함께 주면 쓰지 않는다',
  })
  @ValidateIf(
    ({
      administrativeRuleSerialNo,
      administrativeRuleId,
    }: AdministrativeRuleDetailDto) =>
      isProvided(administrativeRuleId) ||
      !isProvided(administrativeRuleSerialNo),
  )
  @Matches(/^\d+$/, {message: MESSAGE})
  administrativeRuleId?: string
}
