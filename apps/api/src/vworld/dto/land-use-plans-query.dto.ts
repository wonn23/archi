import type {LandUseConflict, LandUsePlansQuery} from '@archi/types'
import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger'
import {IsIn, IsOptional, Matches} from 'class-validator'

const CONFLICTS: LandUseConflict[] = ['1', '2', '3']

/** 토지이용계획 조회 요청. */
export class LandUsePlansQueryDto implements LandUsePlansQuery {
  // 브이월드는 8자리 이상 앞자리 검색도 받지만, 여러 필지가 섞이지 않도록 한 필지만 받는다.
  @ApiProperty({description: '필지고유번호(PNU, 19자리)', example: '2629010600111700002'})
  @Matches(/^\d{19}$/, {message: 'PNU는 19자리 숫자여야 합니다'})
  pnu: string

  @ApiPropertyOptional({
    description: '저촉여부코드(1 포함, 2 저촉, 3 접합). 없으면 모든 저촉여부의 계획을 돌려준다.',
    enum: CONFLICTS,
    example: '1',
  })
  @IsOptional()
  @IsIn(CONFLICTS, {message: '저촉여부코드는 1, 2, 3 중 하나여야 합니다'})
  cnflcAt?: LandUseConflict
}
