import type {LandUseActivity} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'

/** 토지이용행위 한 건. */
export class LandUseActivityDto implements LandUseActivity {
  @ApiProperty({description: '토지이용행위명. 행위제한정보 조회의 landUseNm으로 쓴다.', example: '다세대주택'})
  lunNm: string

  @ApiProperty({description: '토지이용행위코드', example: '03360'})
  lunCd: string
}
