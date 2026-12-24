import {ApiProperty} from '@nestjs/swagger'
import {Matches} from 'class-validator'

export class InterpretationDocumentRequestDto {
  @ApiProperty({description: '법령해석례일련번호', example: '313167'})
  @Matches(/^\d+$/, {message: 'interpretationId는 숫자여야 합니다'})
  interpretationId: string
}
