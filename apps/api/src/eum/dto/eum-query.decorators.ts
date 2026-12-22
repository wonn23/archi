import {applyDecorators} from '@nestjs/common'
import {ApiProperty} from '@nestjs/swagger'
import {Transform, Type} from 'class-transformer'
import {
  ArrayNotEmpty,
  IsArray,
  IsInt,
  IsOptional,
  Matches,
  Min,
} from 'class-validator'

/** 시군구코드(5자리). */
export const AreaCd = () =>
  applyDecorators(
    ApiProperty({
      description: '시군구코드(5자리). PNU 앞 5자리.',
      example: '26290',
    }),
    Matches(/^\d{5}$/, {message: '시군구코드는 5자리 숫자여야 합니다'}),
  )

/** 쉼표로 이어 보낼 코드 목록. 쉼표가 섞이지 않도록 영문 대문자·숫자만 받는다. */
const codeList = (description: string, example: string[], label: string) =>
  applyDecorators(
    ApiProperty({
      description,
      example,
      type: 'array',
      items: {type: 'string', default: '', pattern: '^[A-Z0-9]+$'},
      // Swagger 플러그인이 @Matches의 패턴을 배열에 붙이면 UI가 항목을 이어 붙인 값을 검사하므로 막는다.
      pattern: '',
    }),
    // 쿼리 문자열에서 값이 하나뿐이면 배열이 아닌 문자열로 오므로 배열로 감싼다.
    Transform(({value}) => (typeof value === 'string' ? [value] : value)),
    IsArray(),
    ArrayNotEmpty({message: `${label}를 하나 이상 넣어야 합니다`}),
    Matches(/^[A-Z0-9]+$/, {
      each: true,
      message: `${label}는 영문 대문자와 숫자여야 합니다`,
    }),
  )

/** 지역지구코드 목록. */
export const UcodeList = () =>
  codeList(
    '지역지구코드 목록. 토지이용계획 조회의 prposAreaDstrcCode.',
    ['UQA122', 'UOA110'],
    '지역지구코드',
  )

/** 토지이용행위코드 목록(선택). */
export const LunCdList = () =>
  applyDecorators(
    IsOptional(),
    codeList(
      '토지이용행위코드 목록. 토지이용행위명 조회의 lunCd. 있으면 landUseNm 대신 쓴다.',
      ['02035'],
      '토지이용행위코드',
    ),
  )

/** 페이지 번호(선택). */
export const PageNo = (perPage: number) =>
  applyDecorators(
    ApiProperty({
      required: false,
      description: `페이지 번호. 한 페이지에 ${perPage}건.`,
      default: 1,
      example: 1,
    }),
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
  )
