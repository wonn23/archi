import type {LandUseLaw} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'

/** 지역지구에 토지이용규제를 하는 법령 내용 한 건. */
export class LandUseLawDto implements LandUseLaw {
  @ApiProperty({description: '지역지구코드', example: 'UQA122'})
  ucode: string

  @ApiProperty({description: '지역지구명', example: '제2종일반주거지역'})
  uname: string

  @ApiProperty({
    description: '법령 내용. 조문 제목만 오거나 본문까지 온다. 법률·시행령·시행규칙과 시군구 조례가 섞여 있다.',
    example: '제71조(용도지역안에서의 건축제한)',
  })
  lawContents: string

  @ApiProperty({description: '법령 내용 표기 순서(0 조, 1 항, 2 호, 3 목)', example: '1'})
  lawLevel: string

  @ApiProperty({description: '법령 내용 코드', example: '00000000009419000710000000000000'})
  lawFullCd: string
}
