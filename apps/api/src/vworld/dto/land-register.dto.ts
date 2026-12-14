import type {LandRegister} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'

/** 브이월드 토지(임야)대장 한 건. 숫자도 브이월드가 보낸 문자열 그대로 둔다. */
export class LandRegisterDto implements LandRegister {
  @ApiProperty({description: '필지고유번호', example: '1111010100100890025'})
  pnu: string

  @ApiProperty({description: '법정동코드', example: '1111010100'})
  ldCode: string

  @ApiProperty({description: '법정동명', example: '서울특별시 종로구 청운동'})
  ldCodeNm: string

  @ApiProperty({description: '지번', example: '89-25'})
  mnnmSlno: string

  @ApiProperty({description: '대장구분코드(1 토지대장, 2 임야대장)', example: '1'})
  regstrSeCode: string

  @ApiProperty({description: '대장구분명', example: '토지대장'})
  regstrSeCodeNm: string

  @ApiProperty({description: '지목코드', example: '08'})
  lndcgrCode: string

  @ApiProperty({description: '지목명', example: '대'})
  lndcgrCodeNm: string

  @ApiProperty({description: '면적(㎡)', example: '376.9'})
  lndpclAr: string

  @ApiProperty({description: '소유구분코드', example: '04'})
  posesnSeCode: string

  @ApiProperty({description: '소유구분명', example: '시  도유지'})
  posesnSeCodeNm: string

  @ApiProperty({description: '소유(공유)인수(명)', example: '0'})
  cnrsPsnCo: string

  @ApiProperty({description: '축척구분코드', example: '06'})
  ladFrtlSc: string

  @ApiProperty({description: '축척구분명', example: '1:600'})
  ladFrtlScNm: string

  @ApiProperty({description: '데이터기준일자', example: '2026-11-04'})
  lastUpdtDt: string
}
