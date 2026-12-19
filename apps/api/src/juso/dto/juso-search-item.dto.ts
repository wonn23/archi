import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger'
import type {JusoSearchItem} from '@archi/types'

export class JusoSearchItemDto implements JusoSearchItem {
  @ApiProperty({
    description: '전체 도로명주소',
    example: '서울특별시 종로구 세종대로 209 (세종로)',
  })
  roadAddr: string

  @ApiProperty({
    description: '도로명주소(참고항목 제외)',
    example: '서울특별시 종로구 세종대로 209',
  })
  roadAddrPart1: string

  @ApiPropertyOptional({
    description: '도로명주소 참고항목',
    example: '(세종로)',
  })
  roadAddrPart2?: string

  @ApiProperty({
    description: '지번주소',
    example: '서울특별시 종로구 세종로 1-68',
  })
  jibunAddr: string

  @ApiProperty({
    description: '도로명주소(영문)',
    example: '209 Sejong-daero, Jongno-gu, Seoul',
  })
  engAddr: string

  @ApiProperty({description: '우편번호', example: '03171'})
  zipNo: string

  @ApiProperty({
    description: '행정구역코드(법정동코드 10자리)',
    example: '1111011900',
  })
  admCd: string

  @ApiProperty({description: '도로명코드', example: '111103100012'})
  rnMgtSn: string

  @ApiProperty({
    description: '건물관리번호',
    example: '1111011900100010068000001',
  })
  bdMgtSn: string

  @ApiPropertyOptional({description: '상세건물명', example: '정부서울청사'})
  detBdNmList?: string

  @ApiPropertyOptional({description: '건물명', example: '정부서울청사'})
  bdNm?: string

  @ApiProperty({
    description: '공동주택 여부(1 공동주택, 0 비공동주택)',
    enum: ['0', '1'],
    example: '0',
  })
  bdKdcd: string

  @ApiProperty({description: '시도명', example: '서울특별시'})
  siNm: string

  @ApiProperty({description: '시군구명', example: '종로구'})
  sggNm: string

  @ApiProperty({description: '읍면동명', example: '세종로'})
  emdNm: string

  @ApiProperty({description: '법정리명', example: ''})
  liNm: string

  @ApiProperty({description: '도로명', example: '세종대로'})
  rn: string

  @ApiProperty({
    description: '지하 여부(0 지상, 1 지하)',
    enum: ['0', '1'],
    example: '0',
  })
  udrtYn: string

  @ApiProperty({description: '건물 본번', example: '209'})
  buldMnnm: string

  @ApiProperty({description: '건물 부번(없으면 0)', example: '0'})
  buldSlno: string

  @ApiProperty({
    description: '산 여부(0 대지, 1 산)',
    enum: ['0', '1'],
    example: '0',
  })
  mtYn: string

  @ApiProperty({description: '지번 본번(번지)', example: '1'})
  lnbrMnnm: string

  @ApiProperty({description: '지번 부번(없으면 0)', example: '68'})
  lnbrSlno: string

  @ApiProperty({
    description:
      '변동 이력 여부(0 현행 주소정보, 1 변동된 주소정보에서 검색된 정보)',
    enum: ['0', '1'],
    example: '0',
  })
  hstryYn: string

  @ApiPropertyOptional({description: '관련지번(addInfoYn=Y일 때)', example: ''})
  relJibun?: string

  @ApiPropertyOptional({
    description:
      '관할주민센터(addInfoYn=Y일 때). 참고정보라 실제와 다를 수 있다',
    example: '청운효자동주민센터',
  })
  hemdNm?: string

  @ApiProperty({
    description:
      '필지고유번호(PNU 19자리). admCd·mtYn·lnbrMnnm·lnbrSlno로 서버가 계산한다',
    example: '1111011900100010068',
  })
  pnu: string
}
