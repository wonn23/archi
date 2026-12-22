import type {
  EumDevPermit,
  EumLandUseName,
  EumLaw,
  EumList,
  EumNotice,
  EumRegulation,
  EumRegulationAct,
  EumRegulationLandUse,
  EumZone,
} from '@archi/types'
import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger'

export class EumZoneDto implements EumZone {
  @ApiProperty({description: '지역지구코드', example: 'UQA110'})
  ucode: string

  @ApiProperty({description: '지역지구명', example: '전용주거지역'})
  uname: string

  @ApiProperty({description: '법률코드'})
  lawCode: string

  @ApiProperty({
    description: '법률명',
    example: '「국토의 계획 및 이용에 관한 법률 시행령」',
  })
  lawName: string
}

export class EumLawDto implements EumLaw {
  @ApiProperty({description: '지역지구코드', example: 'UEA120'})
  ucode: string

  @ApiProperty({description: '지역지구명', example: '농업보호구역'})
  uname: string

  @ApiProperty({
    description: '법령 내용. 조문 제목 또는 본문.',
    example: '국토의 계획 및 이용에 관한 법률 제76조',
  })
  lawContents: string

  @ApiProperty({description: '표기 순서(0 조, 1 항, 2 호, 3 목)', example: 0})
  lawLevel: number

  @ApiProperty({description: '법령 내용 코드'})
  lawFullCode: string
}

export class EumLandUseNameDto implements EumLandUseName {
  @ApiProperty({description: '토지이용행위명', example: '아스콘공장'})
  lunNm: string

  @ApiProperty({description: '토지이용행위코드', example: '02035'})
  lunCd: string

  @ApiProperty({description: '조회 순번', example: 10})
  rowNo: number
}

export class EumRegulationLandUseDto implements EumRegulationLandUse {
  @ApiProperty({description: '토지이용명', example: '가축용 창고'})
  name: string

  @ApiProperty({description: '참조 법령조항', type: [String]})
  refLaws: string[]

  @ApiProperty({description: '정의 및 참조사항'})
  definition: string
}

export class EumRegulationActDto implements EumRegulationAct {
  @ApiProperty({description: '행위', example: '건축'})
  actName: string

  @ApiProperty({description: '가능여부', example: '가능'})
  regulation: string

  @ApiProperty({
    description: '조건·제한 예외사항 문장',
    type: [String],
    example: ['4층 이하의 건축물에 한한다.'],
  })
  conditions: string[]

  @ApiProperty({type: [EumRegulationLandUseDto]})
  landUses: EumRegulationLandUseDto[]
}

export class EumRegulationDto implements EumRegulation {
  @ApiProperty({description: '지역지구코드', example: 'UQA430'})
  ucode: string

  @ApiProperty({description: '지역지구명', example: '자연녹지지역'})
  uname: string

  @ApiProperty({description: '지역지구 법령코드'})
  refLawCode: string

  @ApiProperty({description: '지역지구 법령명'})
  refLawName: string

  @ApiProperty({type: [EumRegulationActDto]})
  acts: EumRegulationActDto[]
}

export class EumNoticeDto implements EumNotice {
  @ApiProperty({description: '고시제목'})
  title: string

  @ApiProperty({description: '담당기관', example: '무안군'})
  agency: string

  @ApiProperty({description: '고시일', example: '2022-09-01'})
  noticeDate: string

  @ApiProperty({description: '등록일시', example: '2022-11-04 08:38'})
  registeredAt: string

  @ApiProperty({description: '상세 URL'})
  link: string

  @ApiProperty({description: '일부 내용'})
  summary: string
}

export class EumDevPermitDto implements EumDevPermit {
  @ApiProperty({description: '순번', example: 1})
  no: number

  @ApiProperty({description: '지번고유번호', example: '4163033021100010000'})
  pnu: string

  @ApiProperty({description: '위치명'})
  location: string

  @ApiProperty({description: '지목명'})
  landCategory: string

  @ApiProperty({description: '면적(㎡)', example: 130})
  areaM2: number

  @ApiProperty({description: '용도지역명'})
  zoneName: string

  @ApiProperty({description: '용도지구명'})
  districtName: string

  @ApiProperty({description: '지자체코드', example: '41630'})
  localGovCode: string

  @ApiProperty({description: '지자체명', example: '양주시'})
  localGovName: string

  @ApiProperty({description: '개발행위코드', example: '10000'})
  actCode: string

  @ApiProperty({description: '개발행위명', example: '공작물설치'})
  actName: string

  @ApiProperty({description: '대표개발행위코드', example: '10000'})
  mainActCode: string

  @ApiProperty({description: '대표개발행위명', example: '공작물설치'})
  mainActName: string

  @ApiProperty({description: '신청일자(YYYYMMDD)', example: '20220621'})
  requestedDate: string

  @ApiProperty({description: '허가일자(YYYYMMDD)', example: '20220621'})
  permittedDate: string

  @ApiProperty({description: '개발행위목적', example: '농막설치'})
  purpose: string
}

/** 목록 응답의 공통 머리. */
abstract class EumListDto<T> implements EumList<T> {
  @ApiProperty({description: '총 조회 건수'})
  totalCount: number

  @ApiPropertyOptional({description: '페이지 번호. 페이지가 없는 조회는 없다.'})
  pageNo?: number

  @ApiPropertyOptional({
    description: '총 페이지 수. 페이지가 없는 조회는 없다.',
  })
  totalPages?: number

  abstract items: T[]
}

export class EumZoneListDto extends EumListDto<EumZone> {
  @ApiProperty({type: [EumZoneDto]})
  items: EumZoneDto[]
}

export class EumLawListDto extends EumListDto<EumLaw> {
  @ApiProperty({type: [EumLawDto]})
  items: EumLawDto[]
}

export class EumLandUseNameListDto extends EumListDto<EumLandUseName> {
  @ApiProperty({type: [EumLandUseNameDto]})
  items: EumLandUseNameDto[]
}

export class EumRegulationListDto extends EumListDto<EumRegulation> {
  @ApiProperty({type: [EumRegulationDto]})
  items: EumRegulationDto[]
}

export class EumNoticeListDto extends EumListDto<EumNotice> {
  @ApiProperty({type: [EumNoticeDto]})
  items: EumNoticeDto[]
}

export class EumDevPermitListDto extends EumListDto<EumDevPermit> {
  @ApiProperty({type: [EumDevPermitDto]})
  items: EumDevPermitDto[]
}
