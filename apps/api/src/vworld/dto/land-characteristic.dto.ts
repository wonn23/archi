import type {LandCharacteristic} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'

/** 브이월드 토지특성 한 건. 숫자도 브이월드가 보낸 문자열 그대로 둔다. */
export class LandCharacteristicDto implements LandCharacteristic {
  @ApiProperty({description: '필지고유번호', example: '2629010600111700002'})
  pnu: string

  @ApiProperty({description: '토지일련번호', example: '5746'})
  ladSn: string

  @ApiProperty({description: '법정동코드', example: '2629010600'})
  ldCode: string

  @ApiProperty({description: '법정동명', example: '부산광역시 남구 대연동'})
  ldCodeNm: string

  @ApiProperty({description: '대장구분코드(1 일반, 2 산)', example: '1'})
  regstrSeCode: string

  @ApiProperty({description: '대장구분명', example: '일반'})
  regstrSeCodeNm: string

  @ApiProperty({description: '지번', example: '1170-2'})
  mnnmSlno: string

  @ApiProperty({description: '기준연도', example: '2026'})
  stdrYear: string

  @ApiProperty({description: '기준월', example: '01'})
  stdrMt: string

  @ApiProperty({description: '지목코드', example: '08'})
  lndcgrCode: string

  @ApiProperty({description: '지목명', example: '대'})
  lndcgrCodeNm: string

  @ApiProperty({description: '토지면적(㎡)', example: '11418'})
  lndpclAr: string

  @ApiProperty({description: '용도지역코드1', example: '14'})
  prposArea1: string

  @ApiProperty({description: '용도지역명1', example: '제2종일반주거지역'})
  prposArea1Nm: string

  @ApiProperty({description: '용도지역코드2', example: '00'})
  prposArea2: string

  @ApiProperty({description: '용도지역명2', example: '지정되지않음'})
  prposArea2Nm: string

  @ApiProperty({description: '토지이용상황코드', example: '140'})
  ladUseSittn: string

  @ApiProperty({description: '토지이용상황명', example: '아파트'})
  ladUseSittnNm: string

  @ApiProperty({description: '지형높이코드', example: '03'})
  tpgrphHgCode: string

  @ApiProperty({description: '지형높이명', example: '완경사'})
  tpgrphHgCodeNm: string

  @ApiProperty({description: '지형형상코드', example: '05'})
  tpgrphFrmCode: string

  @ApiProperty({description: '지형형상명', example: '부정형'})
  tpgrphFrmCodeNm: string

  @ApiProperty({description: '도로접면코드', example: '05'})
  roadSideCode: string

  @ApiProperty({description: '도로접면명', example: '중로각지'})
  roadSideCodeNm: string

  @ApiProperty({description: '공시지가(원/㎡)', example: '1591000'})
  pblntfPclnd: string

  @ApiProperty({description: '데이터기준일자', example: '2026-11-13'})
  lastUpdtDt: string
}
