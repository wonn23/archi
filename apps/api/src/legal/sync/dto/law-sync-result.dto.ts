import type {LawSyncResult} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'

export class LawSyncResultDto implements LawSyncResult {
  @ApiProperty({
    description: '조회한 법령명',
    example: '국토의 계획 및 이용에 관한 법률',
  })
  lawName: string

  @ApiProperty({
    description:
      '법령명이 정확히 일치해 저장(새로 넣거나 갱신)한 시행일별 버전 수',
    example: 3,
  })
  savedCount: number
}
