import type {LandUseConflict, LandUsePlan} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'

/** 브이월드 토지이용계획 한 건. 필지에 걸린 용도지역·지구·구역 하나. */
export class LandUsePlanDto implements LandUsePlan {
  @ApiProperty({description: '필지고유번호', example: '2629010600111700002'})
  pnu: string

  @ApiProperty({description: '법정동코드', example: '2629010600'})
  ldCode: string

  @ApiProperty({description: '법정동명', example: '부산광역시 남구 대연동'})
  ldCodeNm: string

  @ApiProperty({description: '대장구분코드(1 토지대장, 2 임야대장)', example: '1'})
  regstrSeCode: string

  @ApiProperty({description: '대장구분명', example: '토지대장'})
  regstrSeCodeNm: string

  @ApiProperty({description: '지번', example: '1170-2'})
  mnnmSlno: string

  @ApiProperty({description: '도면번호', example: '62600002629020250468UQA1220001001'})
  manageNo: string

  @ApiProperty({description: '저촉여부코드(1 포함, 2 저촉, 3 접합)', enum: ['1', '2', '3'], example: '1'})
  cnflcAt: LandUseConflict

  @ApiProperty({description: '저촉여부', example: '포함'})
  cnflcAtNm: string

  @ApiProperty({description: '용도지역지구코드', example: 'UQA122'})
  prposAreaDstrcCode: string

  @ApiProperty({description: '용도지역지구명', example: '제2종일반주거지역'})
  prposAreaDstrcCodeNm: string

  @ApiProperty({description: '등록일자', example: '2025-12-10'})
  registDt: string

  @ApiProperty({description: '데이터기준일자', example: '2026-12-06'})
  lastUpdtDt: string
}
