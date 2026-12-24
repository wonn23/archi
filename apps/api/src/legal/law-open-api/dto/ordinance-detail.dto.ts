import {isProvided} from '@/common/utils/is-provided'
import {OrdinanceDetailParams} from '@/legal/law-open-api/utils/ordinance'
import {ApiPropertyOptional} from '@nestjs/swagger'
import {IsNotEmpty, ValidateIf} from 'class-validator'

export class OrdinanceDetailDto implements OrdinanceDetailParams {
  @ApiPropertyOptional({
    description:
      '자치법규ID. ordinanceSerialNo가 없으면 필수. 주면 그 자치법규의 현행 버전을 조회한다',
    example: '1001',
  })
  @ValidateIf(
    ({ordinanceId, ordinanceSerialNo}: OrdinanceDetailDto) =>
      isProvided(ordinanceId) || !isProvided(ordinanceSerialNo),
  )
  @IsNotEmpty({
    message: 'ordinanceId가 없으면 ordinanceSerialNo가 필요합니다.',
  })
  ordinanceId?: string

  @ApiPropertyOptional({
    description:
      '자치법규일련번호(MST). 버전마다 다르다. ordinanceId가 없으면 필수',
    example: '2001',
  })
  @ValidateIf(
    ({ordinanceSerialNo, ordinanceId}: OrdinanceDetailDto) =>
      isProvided(ordinanceSerialNo) || !isProvided(ordinanceId),
  )
  @IsNotEmpty({
    message: 'ordinanceId가 없으면 ordinanceSerialNo가 필요합니다.',
  })
  ordinanceSerialNo?: string
}
