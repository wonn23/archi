import {ApiProperty, ApiPropertyOptional} from '@nestjs/swagger'
import {
  ArrayUnique,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  ValidateIf,
} from 'class-validator'
import {Transform, Type} from 'class-transformer'

export const LAW_SEARCH_SCOPES = ['LAW_NAME', 'BODY'] as const
export const LAW_STATUSES = ['HISTORY', 'SCHEDULED', 'CURRENT'] as const
export const DEFAULT_LAW_STATUSES: LawStatus[] = ['SCHEDULED', 'CURRENT']
export const LAW_SORTS = [
  'lasc',
  'ldes',
  'dasc',
  'ddes',
  'nasc',
  'ndes',
  'efasc',
  'efdes',
] as const

export type LawSearchScope = (typeof LAW_SEARCH_SCOPES)[number]
export type LawStatus = (typeof LAW_STATUSES)[number]
export type LawSort = (typeof LAW_SORTS)[number]

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

// "a,b"나 ["a", "b"] 모두 배열로 받는다
const toArray = ({value}: {value: unknown}) =>
  typeof value === 'string' ? value.split(',') : value

// 범위의 시작일·종료일 중 하나라도 있으면 둘 다 검증한다
const hasRange = (from: string | undefined, to: string | undefined) =>
  from !== undefined || to !== undefined

export class LawSearchRequestDto {
  @ApiProperty({description: '법령명 검색어', example: '국토'})
  @IsString()
  keyword: string

  @ApiPropertyOptional({
    description: `검색 범위
    LAW_NAME: 법령명(기본값)
    BODY: 본문검색`,
    enum: LAW_SEARCH_SCOPES,
    default: 'LAW_NAME',
  })
  @IsOptional()
  @IsIn(LAW_SEARCH_SCOPES)
  searchScope?: LawSearchScope

  @ApiPropertyOptional({
    description: `법령 시점(법제처 nw, 여러 개 가능, 쉼표로 구분)
    HISTORY: 연혁(nw=1)
    SCHEDULED: 시행예정(nw=2)
    CURRENT: 현행(nw=3)
    입력하지 않으면 SCHEDULED, CURRENT(nw=2,3)로 조회한다`,
    enum: LAW_STATUSES,
    isArray: true,
    default: DEFAULT_LAW_STATUSES,
    example: ['SCHEDULED', 'CURRENT'],
  })
  @IsOptional()
  @Transform(toArray)
  @IsArray()
  @ArrayUnique()
  @IsIn(LAW_STATUSES, {each: true})
  statuses?: LawStatus[]

  @ApiPropertyOptional({description: '법령ID', example: '830'})
  @IsOptional()
  @IsString()
  lawId?: string

  @ApiProperty({description: '검색 결과 페이지', default: 1, example: 1})
  @Type(() => Number)
  @IsInt()
  @Min(1)
  currentPage: number

  @ApiProperty({
    description: '페이지 당 출력할 검색된 결과 수(최대 100)',
    example: 20,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize: number

  @ApiPropertyOptional({
    description: `정렬(기본값 lasc)
    lasc: 법령 오름차순
    ldes: 법령 내림차순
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
  sort?: LawSort

  @ApiPropertyOptional({description: '법령 종류(코드제공)'})
  @IsOptional()
  @IsString()
  kind?: string

  @ApiPropertyOptional({
    description: '시행일자 시작일(종료일과 함께 입력)',
    example: '2026-01-01',
  })
  @ValidateIf((o: LawSearchRequestDto) =>
    hasRange(o.effectiveFrom, o.effectiveTo),
  )
  @Matches(DATE_PATTERN, {
    message: 'effectiveFrom은 YYYY-MM-DD 형식이어야 합니다',
  })
  effectiveFrom?: string

  @ApiPropertyOptional({
    description: '시행일자 종료일(시작일과 함께 입력)',
    example: '2026-12-31',
  })
  @ValidateIf((o: LawSearchRequestDto) =>
    hasRange(o.effectiveFrom, o.effectiveTo),
  )
  @Matches(DATE_PATTERN, {
    message: 'effectiveTo는 YYYY-MM-DD 형식이어야 합니다',
  })
  effectiveTo?: string

  @ApiPropertyOptional({
    description: '공포일자 시작일(종료일과 함께 입력)',
    example: '2026-01-01',
  })
  @ValidateIf((o: LawSearchRequestDto) =>
    hasRange(o.promulgatedFrom, o.promulgatedTo),
  )
  @Matches(DATE_PATTERN, {
    message: 'promulgatedFrom은 YYYY-MM-DD 형식이어야 합니다',
  })
  promulgatedFrom?: string

  @ApiPropertyOptional({
    description: '공포일자 종료일(시작일과 함께 입력)',
    example: '2026-12-31',
  })
  @ValidateIf((o: LawSearchRequestDto) =>
    hasRange(o.promulgatedFrom, o.promulgatedTo),
  )
  @Matches(DATE_PATTERN, {
    message: 'promulgatedTo는 YYYY-MM-DD 형식이어야 합니다',
  })
  promulgatedTo?: string
}
