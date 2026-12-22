import type {
  EumDevPermitsQuery,
  EumLandUseNamesQuery,
  EumLawsQuery,
  EumNoticesQuery,
  EumRegulationsQuery,
  EumZonesQuery,
} from '@archi/types'
import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger'
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  ValidateIf,
} from 'class-validator'
import {AreaCd, LunCdList, PageNo, UcodeList} from './eum-query.decorators'

/** 지역·지구 코드 조회 요청. */
export class EumZonesQueryDto implements EumZonesQuery {
  @AreaCd()
  areaCd: string

  @ApiPropertyOptional({
    description: '지역지구명 검색어. 없으면 전체.',
    example: '주거지역',
  })
  @IsOptional()
  @IsString()
  uname?: string
}

/** 토지이용규제 법령정보 조회 요청. */
export class EumLawsQueryDto implements EumLawsQuery {
  @AreaCd()
  areaCd: string

  @UcodeList()
  ucodeList: string[]
}

/** 토지이용행위명 조회 요청. */
export class EumLandUseNamesQueryDto implements EumLandUseNamesQuery {
  @ApiProperty({description: '토지이용행위명 검색어', example: '단독주택'})
  @IsString()
  @IsNotEmpty({message: '토지이용행위명을 넣어야 합니다'})
  landUseNm: string

  @PageNo(10)
  pageNo?: number
}

/** 토지이용규제 행위제한정보 조회 요청. */
export class EumRegulationsQueryDto implements EumRegulationsQuery {
  @AreaCd()
  areaCd: string

  @UcodeList()
  ucodeList: string[]

  @ApiPropertyOptional({
    description:
      '토지이용행위명. 토지이용행위명 조회 결과의 lunNm과 정확히 같아야 한다. lunCds가 없으면 필수.',
    example: '다세대주택',
  })
  @ValidateIf((query: EumRegulationsQueryDto) => !query.lunCds)
  @IsString()
  @IsNotEmpty({message: '토지이용행위명이나 토지이용행위코드를 넣어야 합니다'})
  landUseNm?: string

  @LunCdList()
  lunCds?: string[]
}

/** 고시정보 조회 요청. */
export class EumNoticesQueryDto implements EumNoticesQuery {
  @AreaCd()
  areaCd: string

  @ApiProperty({description: '조회 시작일(YYYYMMDD)', example: '20240101'})
  @Matches(/^\d{8}$/, {message: '시작일은 YYYYMMDD 8자리여야 합니다'})
  startDt: string

  @ApiProperty({description: '조회 종료일(YYYYMMDD)', example: '20240131'})
  @Matches(/^\d{8}$/, {message: '종료일은 YYYYMMDD 8자리여야 합니다'})
  endDt: string

  @PageNo(10)
  pageNo?: number
}

/** 개발 인허가 목록 조회 요청. */
export class EumDevPermitsQueryDto implements EumDevPermitsQuery {
  @AreaCd()
  areaCd: string

  @ApiProperty({description: '허가일자(YYYYMMDD)', example: '20220621'})
  @Matches(/^\d{8}$/, {message: '허가일자는 YYYYMMDD 8자리여야 합니다'})
  prmisnDe: string

  @PageNo(30)
  pageNo?: number
}
