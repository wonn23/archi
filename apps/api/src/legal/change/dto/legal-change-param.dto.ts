import {ApiProperty} from '@nestjs/swagger'
import {Matches} from 'class-validator'

/** 개정 기록 하나를 가리키는 경로 값. */
export class LegalChangeParamDto {
  @ApiProperty({description: '개정 기록 id', example: '10'})
  @Matches(/^\d{1,18}$/, {message: '개정 기록 id는 숫자여야 합니다'})
  id: string
}
