import {LAW_SORTS, type LawSort} from '@/common/constants/law-sorts'
import {
  ADMINISTRATIVE_RULE_KIND_CODES,
  ADMINISTRATIVE_RULE_SEARCH_SCOPE_CODES,
  ADMINISTRATIVE_RULE_VERSION_SCOPE_CODES,
  type AdministrativeRuleKind,
  type AdministrativeRuleSearchScope,
  type AdministrativeRuleVersionScope,
} from '@/law-open-api/constants/administrative-rule-search'
import {
  ADMINISTRATIVE_RULE_SEARCH_MAX_PAGE_SIZE,
  type AdministrativeRuleSearchParams,
} from '@/law-open-api/utils/administrative-rule'
import {ApiPropertyOptional} from '@nestjs/swagger'
import {Type} from 'class-transformer'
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

const SEARCH_SCOPES = Object.keys(ADMINISTRATIVE_RULE_SEARCH_SCOPE_CODES)
const VERSION_SCOPES = Object.keys(ADMINISTRATIVE_RULE_VERSION_SCOPE_CODES)
const KINDS = Object.keys(ADMINISTRATIVE_RULE_KIND_CODES)
const DATE_PATTERN = /^\d{8}$/

// 범위의 시작일·종료일 중 하나라도 있으면 둘 다 검증한다
const hasRange = (from: string | undefined, to: string | undefined) =>
  from !== undefined || to !== undefined

export class AdministrativeRuleSearchRequestDto implements AdministrativeRuleSearchParams {
  @ApiPropertyOptional({
    description:
      '검색어. 검색 범위(searchScope)에 따라 행정규칙명 또는 본문에서 찾는다. 없으면 나머지 조건에 맞는 모든 행정규칙을 조회한다',
    example: '오피스텔 건축기준',
  })
  @IsOptional()
  @IsString()
  keyword?: string

  @ApiPropertyOptional({
    description: '검색 범위(법제처 search)',
    enum: SEARCH_SCOPES,
    default: '행정규칙명',
  })
  @IsOptional()
  @IsIn(SEARCH_SCOPES)
  searchScope: AdministrativeRuleSearchScope = '행정규칙명'

  @ApiPropertyOptional({
    description: `조회할 버전 범위(법제처 nw)
    현행: 현행 버전만(nw=1, 기본값)
    전체버전: 현행까지 포함한 모든 버전(nw=2). 시행 전인 버전도 여기에만 나온다`,
    enum: VERSION_SCOPES,
    default: '현행',
  })
  @IsOptional()
  @IsIn(VERSION_SCOPES)
  versionScope: AdministrativeRuleVersionScope = '현행'

  @ApiPropertyOptional({
    description: '행정규칙 종류(법제처 knd). 없으면 모든 종류를 조회한다',
    enum: KINDS,
  })
  @IsOptional()
  @IsIn(KINDS)
  kind?: AdministrativeRuleKind

  @ApiPropertyOptional({
    description: '소관부처 코드(법제처 org, 7자리). 국토교통부 1613000',
  })
  @IsOptional()
  @Matches(/^\d{7}$/, {message: 'orgCode는 7자리 숫자여야 합니다'})
  orgCode?: string

  @ApiPropertyOptional({
    description: '발령번호(법제처 nb). 제2024-1066호는 2024-1066',
  })
  @IsOptional()
  @Matches(/^\d+(-\d+)*$/, {
    message: 'issueNo는 2024-1066처럼 숫자와 -로만 써야 합니다',
  })
  issueNo?: string

  @ApiPropertyOptional({
    description: '발령일자 시작일(YYYYMMDD). issuedTo와 함께 입력한다',
  })
  @ValidateIf((o: AdministrativeRuleSearchRequestDto) =>
    hasRange(o.issuedFrom, o.issuedTo),
  )
  @Matches(DATE_PATTERN, {message: 'issuedFrom은 YYYYMMDD 형식이어야 합니다'})
  issuedFrom?: string

  @ApiPropertyOptional({
    description: '발령일자 종료일(YYYYMMDD). issuedFrom과 함께 입력한다',
  })
  @ValidateIf((o: AdministrativeRuleSearchRequestDto) =>
    hasRange(o.issuedFrom, o.issuedTo),
  )
  @Matches(DATE_PATTERN, {message: 'issuedTo는 YYYYMMDD 형식이어야 합니다'})
  issuedTo?: string

  @ApiPropertyOptional({
    description: '법제처 수정일자 시작일(YYYYMMDD). modifiedTo와 함께 입력한다',
  })
  @ValidateIf((o: AdministrativeRuleSearchRequestDto) =>
    hasRange(o.modifiedFrom, o.modifiedTo),
  )
  @Matches(DATE_PATTERN, {
    message: 'modifiedFrom은 YYYYMMDD 형식이어야 합니다',
  })
  modifiedFrom?: string

  @ApiPropertyOptional({
    description:
      '법제처 수정일자 종료일(YYYYMMDD). modifiedFrom과 함께 입력한다',
  })
  @ValidateIf((o: AdministrativeRuleSearchRequestDto) =>
    hasRange(o.modifiedFrom, o.modifiedTo),
  )
  @Matches(DATE_PATTERN, {message: 'modifiedTo는 YYYYMMDD 형식이어야 합니다'})
  modifiedTo?: string

  @ApiPropertyOptional({
    description: `정렬(기본값 lasc)
    lasc: 행정규칙명 오름차순
    ldes: 행정규칙명 내림차순
    dasc: 발령일자 오름차순
    ddes: 발령일자 내림차순
    nasc: 발령번호 오름차순
    ndes: 발령번호 내림차순
    efasc: 시행일자 오름차순
    efdes: 시행일자 내림차순`,
    enum: LAW_SORTS,
    default: 'lasc',
  })
  @IsOptional()
  @IsIn(LAW_SORTS)
  sort: LawSort = 'lasc'

  @ApiPropertyOptional({description: '검색 결과 페이지', default: 1})
  @Type(() => Number)
  @IsInt()
  @Min(1)
  currentPage: number = 1

  @ApiPropertyOptional({
    description: '페이지 당 출력할 검색된 결과 수(최대 100)',
    default: 20,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(ADMINISTRATIVE_RULE_SEARCH_MAX_PAGE_SIZE)
  pageSize: number = 20
}
