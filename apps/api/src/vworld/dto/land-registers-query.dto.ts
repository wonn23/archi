import type {LandRegistersQuery} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'
import {Matches} from 'class-validator'

/** 토지임야 조회 요청. */
export class LandRegistersQueryDto implements LandRegistersQuery {
  // 브이월드는 앞자리 검색도 받지만, 여러 필지가 섞이지 않도록 한 필지만 받는다.
  @ApiProperty({description: '필지고유번호(PNU, 19자리)', example: '1111010100100890025'})
  @Matches(/^\d{19}$/, {message: 'PNU는 19자리 숫자여야 합니다'})
  pnu: string
}
