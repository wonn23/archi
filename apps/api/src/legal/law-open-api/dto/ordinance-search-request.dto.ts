import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger'
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  ValidateIf,
} from 'class-validator'
import {Type} from 'class-transformer'
import {LAW_SORTS, LawSort} from '@/common/constants/law-sorts'
import {
  ORDINANCE_KINDS,
  OrdinanceKindCode,
} from '@/legal/law-open-api/constants/ordinance-kinds'
import type {OrdinanceSearchParams} from '@/legal/law-open-api/utils/ordinance'

export const ORDINANCE_SEARCH_SCOPES = ['LAW_NAME', 'BODY'] as const
export const ORDINANCE_VERSION_SCOPES = ['최신공포본', '전체버전'] as const
export const DEFAULT_ORDINANCE_VERSION_SCOPE = '최신공포본'
const ORDINANCE_KIND_CODES = Object.keys(ORDINANCE_KINDS) as OrdinanceKindCode[]

export type OrdinanceSearchScope = (typeof ORDINANCE_SEARCH_SCOPES)[number]
// 자치법규의 상태가 아니라 목록에서 어느 버전까지 받을지 고르는 조회 조건이다
export type OrdinanceVersionScope = (typeof ORDINANCE_VERSION_SCOPES)[number]

const DATE_PATTERN = /^\d{8}$/
const ORG_CODE_PATTERN = /^\d{7}$/

// 범위의 시작일·종료일 중 하나라도 있으면 둘 다 검증한다
const hasRange = (from: string | undefined, to: string | undefined) =>
  from !== undefined || to !== undefined

export class OrdinanceSearchRequestDto implements OrdinanceSearchParams {
  @ApiProperty({description: '지자체 법규명 검색어', example: '부산'})
  @IsString()
  keyword: string

  @ApiPropertyOptional({
    description: `검색 범위
    LAW_NAME: 자치법규명(기본값)
    BODY: 본문검색`,
    enum: ORDINANCE_SEARCH_SCOPES,
    default: 'LAW_NAME',
  })
  @IsOptional()
  @IsIn(ORDINANCE_SEARCH_SCOPES)
  searchScope: OrdinanceSearchScope = 'LAW_NAME'

  @ApiPropertyOptional({
    description: `조회할 버전 범위(법제처 nw)
    최신공포본: 자치법규마다 가장 최근에 공포된 버전 하나(nw=1, 기본값)
    전체버전: 최신공포본까지 포함한 모든 버전(nw=2)
    자치법규의 상태가 아니라 조회 조건이다. 최신공포본은 시행 전일 수 있고, 응답에는 법령의 현행연혁코드 같은 상태값이 없다. 시행 중인 버전은 전체버전에서 시행일자로 고른다`,
    enum: ORDINANCE_VERSION_SCOPES,
    default: DEFAULT_ORDINANCE_VERSION_SCOPE,
    example: '최신공포본',
  })
  @IsOptional()
  @IsIn(ORDINANCE_VERSION_SCOPES)
  versionScope: OrdinanceVersionScope = DEFAULT_ORDINANCE_VERSION_SCOPE

  @ApiProperty({description: '검색 결과 페이지', default: 1, example: 1})
  @Type(() => Number)
  @IsInt()
  @Min(1)
  currentPage: number = 1

  @ApiProperty({
    description: '페이지 당 출력할 검색된 결과 수(최대 100)',
    default: 20,
    example: 20,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize: number = 20

  @ApiPropertyOptional({
    description: `정렬(기본값 lasc)
    lasc: 자치법규 오름차순
    ldes: 자치법규 내림차순
    dasc: 공포일자 오름차순
    ddes: 공포일자 내림차순
    nasc: 공포번호 오름차순
    ndes: 공포번호 내림차순
    efasc: 시행일자 오름차순
    efdes: 시행일자 내림차순`,
    enum: LAW_SORTS,
    default: 'lasc',
  })
  @IsOptional()
  @IsIn(LAW_SORTS)
  sort: LawSort = 'lasc'

  @ApiPropertyOptional({
    description: `자치법규 종류(법제처 knd)
    30001: 조례
    30002: 규칙
    30003: 훈령
    30004: 예규
    30006: 기타
    30010: 고시
    30011: 의회규칙`,
    enum: ORDINANCE_KIND_CODES,
    example: '30001',
  })
  @IsOptional()
  @IsIn(ORDINANCE_KIND_CODES)
  kind?: OrdinanceKindCode

  @ApiPropertyOptional({
    description:
      '자치법규 분야코드(법제처 ordinFd). 코드는 법제처 지자체 분야코드 openAPI에서 제공한다',
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  fieldCode?: number

  @ApiPropertyOptional({
    description: '시행일자 시작일(종료일과 함께 입력)',
    example: '20260101',
  })
  @ValidateIf((o: OrdinanceSearchRequestDto) =>
    hasRange(o.effectiveFrom, o.effectiveTo),
  )
  @Matches(DATE_PATTERN, {
    message: 'effectiveFrom은 YYYYMMDD 형식이어야 합니다',
  })
  effectiveFrom?: string

  @ApiPropertyOptional({
    description: '시행일자 종료일(시작일과 함께 입력)',
    example: '20261231',
  })
  @ValidateIf((o: OrdinanceSearchRequestDto) =>
    hasRange(o.effectiveFrom, o.effectiveTo),
  )
  @Matches(DATE_PATTERN, {
    message: 'effectiveTo는 YYYYMMDD 형식이어야 합니다',
  })
  effectiveTo?: string

  @ApiPropertyOptional({
    description: '공포일자 시작일(종료일과 함께 입력)',
    example: '20260101',
  })
  @ValidateIf((o: OrdinanceSearchRequestDto) =>
    hasRange(o.promulgatedFrom, o.promulgatedTo),
  )
  @Matches(DATE_PATTERN, {
    message: 'promulgatedFrom은 YYYYMMDD 형식이어야 합니다',
  })
  promulgatedFrom?: string

  @ApiPropertyOptional({
    description: '공포일자 종료일(시작일과 함께 입력)',
    example: '20261231',
  })
  @ValidateIf((o: OrdinanceSearchRequestDto) =>
    hasRange(o.promulgatedFrom, o.promulgatedTo),
  )
  @Matches(DATE_PATTERN, {
    message: 'promulgatedTo는 YYYYMMDD 형식이어야 합니다',
  })
  promulgatedTo?: string

  @ApiPropertyOptional({
    description: '시·도 기관코드(법제처 org, 7자리)',
    example: '6110000',
  })
  @IsOptional()
  @Matches(ORG_CODE_PATTERN, {message: 'orgCode는 7자리 숫자여야 합니다'})
  orgCode?: string

  @ApiPropertyOptional({
    description:
      '시·군·구 기관코드(법제처 sborg, 7자리). orgCode와 함께 입력한다',
    example: '3160000',
  })
  @IsOptional()
  @Matches(ORG_CODE_PATTERN, {message: 'subOrgCode는 7자리 숫자여야 합니다'})
  subOrgCode?: string
}
