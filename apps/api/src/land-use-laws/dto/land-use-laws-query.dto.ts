import type {LandUseLawsQuery} from '@archi/types'
import {ApiProperty} from '@nestjs/swagger'
import {Transform} from 'class-transformer'
import {ArrayNotEmpty, IsArray, Matches} from 'class-validator'

/** 토지이용규제 법령정보 조회 요청. */
export class LandUseLawsQueryDto implements LandUseLawsQuery {
  @ApiProperty({
    description: '시군구코드(5자리). PNU 앞 5자리.',
    example: '26290',
  })
  @Matches(/^\d{5}$/, {message: '시군구코드는 5자리 숫자여야 합니다'})
  areaCd: string

  // 토지이음에는 쉼표로 이어 보내므로 쉼표가 섞이지 않도록 영문 대문자·숫자만 받는다.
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
}
