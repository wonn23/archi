import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger'
import {IsOptional, Matches} from 'class-validator'

export class EffectiveLawDetailDto {
  @ApiProperty({
    description: '법령일련번호(법제처 MST). 법령 버전마다 다르다',
    example: '270351',
  })
  @Matches(/^\d+$/, {message: 'lawSerialNo는 숫자여야 합니다'})
  lawSerialNo: string

  @ApiProperty({
    description:
      '시행일자. 같은 법령일련번호에 시행일이 여러 개일 수 있어 함께 입력한다',
    example: '2026-01-01',
  })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'effectiveDate는 YYYY-MM-DD 형식이어야 합니다',
  })
  effectiveDate: string

  @ApiPropertyOptional({
    description:
      '조 번호 6자리(조 4자리 + 가지번호 2자리). 제2조는 000200, 제2조의2는 000202. 없으면 법령 전체를 조회한다',
    example: '000200',
  })
  @IsOptional()
  @Matches(/^\d{6}$/, {message: 'articleNumber는 6자리 숫자여야 합니다'})
  articleNumber?: string
}
