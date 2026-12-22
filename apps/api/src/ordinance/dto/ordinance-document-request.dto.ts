import {ApiProperty} from '@nestjs/swagger'
import {Matches} from 'class-validator'

export class OrdinanceDocumentRequestDto {
  @ApiProperty({
    description: '자치법규일련번호(법제처 MST)',
    example: '2152155',
  })
  @Matches(/^\d+$/, {message: 'ordinanceSerialNo는 숫자여야 합니다'})
  ordinanceSerialNo: string
}
