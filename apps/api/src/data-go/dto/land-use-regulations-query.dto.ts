import type {LandUseRegulationsQuery} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'
import {Transform} from 'class-transformer'
import {
  ArrayNotEmpty,
  IsArray,
  IsNotEmpty,
  IsString,
  Matches,
} from 'class-validator'

/** 토지이용규제 행위제한정보 조회 요청. */
export class LandUseRegulationsQueryDto implements LandUseRegulationsQuery {
  @ApiProperty({
    description: '시군구코드(5자리). PNU 앞 5자리.',
    example: '26290',
  })
  @Matches(/^\d{5}$/, {message: '시군구코드는 5자리 숫자여야 합니다'})
  areaCd: string

  // 포털에는 쉼표로 이어 보내므로 쉼표가 섞이지 않도록 영문 대문자·숫자만 받는다.
  @ApiProperty({
    description: '지역지구코드 목록. 토지이용계획 조회의 prposAreaDstrcCode.',
    example: ['UQA122', 'UOA110'],
    type: 'array',
    items: {type: 'string', default: '', pattern: '^[A-Z0-9]+$'},
    // Swagger 플러그인이 @Matches의 패턴을 배열에 붙이면 UI가 항목을 이어 붙인 값을 검사하므로 막는다.
    pattern: '',
  })
  // 쿼리 문자열에서 값이 하나뿐이면 배열이 아닌 문자열로 오므로 배열로 감싼다.
  @Transform(({value}) => (typeof value === 'string' ? [value] : value))
  @IsArray()
  @ArrayNotEmpty({message: '지역지구코드를 하나 이상 넣어야 합니다'})
  @Matches(/^[A-Z0-9]+$/, {
    each: true,
    message: '지역지구코드는 영문 대문자와 숫자여야 합니다',
  })
  ucodeList: string[]

  @ApiProperty({
    description:
      '토지이용행위명. 토지이용행위 검색 결과의 lunNm과 정확히 같아야 한다("주택"으로는 찾지 못하고 "다세대주택"처럼 넣는다).',
    example: '다세대주택',
  })
  @IsString()
  @IsNotEmpty({message: '토지이용행위명을 넣어야 합니다'})
  landUseNm: string
}
