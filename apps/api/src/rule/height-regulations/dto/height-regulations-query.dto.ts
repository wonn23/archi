import type {HeightRegulationsQuery} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'
import {Matches} from 'class-validator'

/** 층수·높이 관련 조문 조회 요청. */
export class HeightRegulationsQueryDto implements HeightRegulationsQuery {
  @ApiProperty({
    description: '필지고유번호(PNU, 19자리)',
    example: '4715010500102980003',
  })
  @Matches(/^\d{19}$/, {message: 'PNU는 19자리 숫자여야 합니다'})
  pnu: string
}
