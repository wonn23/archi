import {ApiProperty} from '@nestjs/swagger'
import {Matches} from 'class-validator'

export class LawDocumentRequestDto {
  @ApiProperty({
    description: '법령일련번호(법제처 MST)',
    example: '283743',
  })
  @Matches(/^\d+$/, {message: 'lawSerialNo는 숫자여야 합니다'})
  lawSerialNo: string

  @ApiProperty({
    description:
      '그 버전의 시행일자(YYYYMMDD). 법령 목록의 시행일자와 정확히 같아야 한다',
    example: '20260828',
  })
  @Matches(/^\d{8}$/, {message: 'effectiveDate는 YYYYMMDD 형식이어야 합니다'})
  effectiveDate: string
}
