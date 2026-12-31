import type {ChatRequest} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'
import {Transform} from 'class-transformer'
import {IsNotEmpty, IsString, Matches, MaxLength} from 'class-validator'

export class ChatRequestDto implements ChatRequest {
  @ApiProperty({
    description: '법규에 대한 질문. 500자까지',
    example: '제2종일반주거지역의 용적률은 몇 퍼센트까지인가요?',
  })
  @Transform(({value}: {value: unknown}) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty({message: '질문이 비어 있으면 안 됩니다'})
  @MaxLength(500, {message: '질문은 500자까지 쓸 수 있습니다'})
  question: string

  @ApiProperty({
    description: '필지고유번호(PNU, 19자리). 이 대지를 관할하는 조례를 찾는다',
    example: '4715010500102980003',
  })
  @Matches(/^\d{19}$/, {message: 'PNU는 19자리 숫자여야 합니다'})
  pnu: string
}
