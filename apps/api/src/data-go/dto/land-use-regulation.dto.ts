import type {LandUseAct, LandUseInfo, LandUseRegulation} from '@archi/types'
import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger'

/** 토지이용 하나의 정의와 참조 법령. */
export class LandUseInfoDto implements LandUseInfo {
  @ApiProperty({description: '토지이용명', example: '다세대주택'})
  nodeDesc: string

  @ApiProperty({description: '참조 법령조항', example: ['건축법 시행령 별표 1 제2호다목']})
  refLaws: string[]

  @ApiPropertyOptional({
    description: '정의 및 참조사항',
    example: '- 주택으로 쓰는 1개 동의 바닥면적 합계가 660제곱미터 이하이고, 층수가 4개 층 이하인 주택',
  })
  defRef?: string
}

/** 행위 하나의 가능여부. */
export class LandUseActDto implements LandUseAct {
  @ApiProperty({description: '행위', example: '건축'})
  actNm: string

  @ApiProperty({description: '가능여부', example: '가능'})
  regNm: string

  @ApiProperty({
    description: '조건·제한·예외사항 내용',
    example: ['경관관리 등을 위하여 도시·군계획조례로 건축물의 층수를 제한하는 경우에는 그 층수 이하의 건축물로 한정한다'],
  })
  conditions: string[]

  @ApiProperty({description: '이 행위에 해당하는 토지이용', type: [LandUseInfoDto]})
  landUses: LandUseInfoDto[]
}

/** 지역지구 하나에서 토지이용행위의 가능여부. */
export class LandUseRegulationDto implements LandUseRegulation {
  @ApiProperty({description: '지역지구코드', example: 'UQA122'})
  ucode: string

  @ApiProperty({description: '지역지구명', example: '제2종일반주거지역'})
  uname: string

  @ApiProperty({description: '지역지구 법령코드', example: '00000000009419000300000001002002'})
  ucodeRefLawCd: string

  @ApiPropertyOptional({
    description: '지역지구 지정 근거 법령. 오지 않는 지역지구도 있다.',
    example: '교육환경 보호에 관한 법률 제8조 제1항 제1호 교육환경보호구역의 설정 등',
  })
  ucodeRefLawNm?: string

  @ApiProperty({
    description: '행위별 가능여부. 이 지역지구에 해당 토지이용행위의 규제 정보가 없으면 빈 배열.',
    type: [LandUseActDto],
  })
  acts: LandUseActDto[]
}
