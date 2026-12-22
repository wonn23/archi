import type {ParcelQuery} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'
import {Matches} from 'class-validator'

/** 필지 경계·용도지역 조회 요청. */
export class ParcelQueryDto implements ParcelQuery {
  @ApiProperty({
    description: '필지고유번호(PNU, 19자리)',
    example: '1171010600100650021',
  })
  @Matches(/^\d{19}$/, {message: 'PNU는 19자리 숫자여야 합니다'})
  pnu: string
}
