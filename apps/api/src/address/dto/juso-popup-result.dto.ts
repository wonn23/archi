import {ApiProperty} from '@nestjs/swagger'
import {IsString, Matches} from 'class-validator'
import type {JusoPopupResult} from '@/address/utils/juso-popup'

/** juso.go.kr 팝업이 returnUrl로 POST하는 선택 결과(form-urlencoded). 쓰지 않는 필드는 버린다. */
export class JusoPopupResultDto implements JusoPopupResult {
  @ApiProperty({
    description: '도로명주소(참고항목 제외)',
    example: '서울특별시 종로구 세종대로 209',
  })
  @IsString()
  roadAddrPart1: string

  @ApiProperty({description: '도로명주소 참고항목', example: '(세종로)'})
  @IsString()
  roadAddrPart2: string

  @ApiProperty({
    description: '지번주소',
    example: '서울특별시 종로구 세종로 1-68',
  })
  @IsString()
  jibunAddr: string

  @ApiProperty({description: '우편번호', example: '03171'})
  @IsString()
  zipNo: string

  @ApiProperty({description: '건물명', example: '정부서울청사'})
  @IsString()
  bdNm: string

  @ApiProperty({
    description: '건물관리번호',
    example: '1111011900100010068000001',
  })
  @IsString()
  bdMgtSn: string

  @ApiProperty({description: '법정동코드(10자리)', example: '1111011900'})
  @Matches(/^\d{10}$/)
  admCd: string

  @ApiProperty({
    description: '산 여부(0 대지, 1 산)',
    enum: ['0', '1'],
    example: '0',
  })
  @Matches(/^[01]$/)
  mtYn: string

  @ApiProperty({description: '지번 본번(최대 4자리)', example: '1'})
  @Matches(/^\d{1,4}$/)
  lnbrMnnm: string

  @ApiProperty({description: '지번 부번(최대 4자리, 없으면 0)', example: '68'})
  @Matches(/^\d{1,4}$/)
  lnbrSlno: string
}
