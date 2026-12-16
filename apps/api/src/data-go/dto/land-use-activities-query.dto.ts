import type {LandUseActivitiesQuery} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'
import {IsNotEmpty, IsString} from 'class-validator'

/** 토지이용행위 검색 요청. */
export class LandUseActivitiesQueryDto implements LandUseActivitiesQuery {
  @ApiProperty({
    description:
      '토지이용행위명. 사용자 입력이 필요하다. 이 글자가 들어간 행위명을 모두 찾는다.',
    example: '주택',
  })
  @IsString()
  @IsNotEmpty({message: '토지이용행위명을 넣어야 합니다'})
  landUseNm: string
}
