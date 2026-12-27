import {Body, Controller, HttpCode, HttpException, Post} from '@nestjs/common'
import {Transform} from 'class-transformer'
import {
  IsIn,
  IsString,
  IsOptional,
  IsDateString,
  ValidateIf,
  Matches,
  IsInt,
  IsBoolean,
  ArrayMinSize,
  NotEquals,
  IsNumber,
  Min,
  Max,
  IsArray,
  ArrayMaxSize,
  ArrayUnique,
  Length,
} from 'class-validator'
import {DataSource} from 'typeorm'
import type {LegalReviewRequest, LegalReviewResponse} from '@archi/types'
import {normalizeNames} from './review-input'
import {loadCatalog} from './catalog'
import {explore} from './explore'

const nullable = (_: unknown, v: unknown) => v !== null
const day = /^\d{4}-\d{2}-\d{2}$/
export class ReviewDto implements LegalReviewRequest {
  @IsOptional() @IsInt() @Min(1) buildingFloors?: number | null
  @IsOptional() @IsInt() @Min(1) unitsOnFloor?: number | null
  @IsOptional() @IsNumber() @Min(0) useAreaM2?: number | null
  @IsOptional() @IsNumber() @Min(0) useLivingM2?: number | null
  @IsOptional() @IsNumber() @Min(0) requiredWidthM?: number | null
  @IsOptional() @IsNumber() @Min(0) deadEndLengthM?: number | null
  @IsOptional() @IsNumber() @Min(0) secondWidthM?: number | null
  @IsOptional() @IsNumber() @Min(0) cornerAngle?: number | null
  @IsOptional() @IsNumber() @Min(0) frontageM?: number | null
  @IsOptional() @IsBoolean() automaticPlant?: boolean | null
  @IsOptional() @IsBoolean() automaticSuppression?: boolean | null
  @IsOptional() @IsBoolean() factoryCertified?: boolean | null
  @IsOptional() @IsBoolean() unmanned?: boolean | null
  @IsOptional() @IsBoolean() firstThreeUses?: boolean | null
  @IsOptional() @IsBoolean() fireCompartment?: boolean | null
  @IsOptional() @IsBoolean() openCorridor?: boolean | null
  @IsOptional() @IsBoolean() centerLine?: boolean | null
  @IsOptional() @IsBoolean() deadEnd?: boolean | null
  @IsOptional() @IsBoolean() terrainNotice?: boolean | null
  @IsOptional() @IsBoolean() township?: boolean | null
  @IsOptional() @IsBoolean() urban?: boolean | null
  @IsOptional() @IsBoolean() corner?: boolean | null
  @IsOptional() @IsBoolean() frontageException?: boolean | null
  @IsOptional() @IsBoolean() finalNotice?: boolean | null
  @IsOptional() @IsBoolean() transitionChecked?: boolean | null
  @IsOptional() @IsString() @Length(1, 100) eventType?: string | null
  @IsOptional() @IsString() @Length(1, 100) repealSource?: string | null
  @IsOptional() @IsString() @Length(1, 100) successorKey?: string | null
  @IsOptional() @IsString() @Length(1, 100) residualSource?: string | null
  @IsOptional() @IsString() @Length(1, 100) lineNumber?: string | null
  @IsOptional() @Matches(day) @IsDateString({strict: true}) repealDate?:
    string | null
  @IsOptional() @Matches(day) @IsDateString({strict: true}) lineDate?:
    string | null

  @IsOptional() @IsBoolean() refugeFloor?: boolean | null
  @IsOptional() @IsBoolean() actualRoute?: boolean | null
  @IsOptional() @IsBoolean() basement?: boolean | null
  @IsOptional() @IsBoolean() fireStructure?: boolean | null
  @IsOptional() @IsBoolean() factoryException?: boolean | null
  @IsOptional() @IsBoolean() legalRoad?: boolean | null
  @IsOptional() @IsBoolean() roadBoundary?: boolean | null
  @IsOptional() @IsBoolean() designatedLine?: boolean | null
  @IsOptional() @IsBoolean() lineNotice?: boolean | null
  @IsOptional() @IsBoolean() lineDrawing?: boolean | null
  @IsOptional() @IsNumber() @Min(0) walkingDistanceM?: number | null
  @IsOptional() @IsNumber() @Min(0) livingAreaM2?: number | null
  @IsOptional() @IsNumber() @Min(0) roadWidthM?: number | null
  @IsOptional() @IsInt() @NotEquals(0) floorNumber?: number | null
  @IsOptional() @IsString() @Matches(/\S/) @Length(1, 80) floorUse?:
    string | null
  @IsOptional()
  @IsArray()
  @ArrayMinSize(5)
  @ArrayMaxSize(5)
  @IsIn(['해당', '비해당', '미확인'], {each: true})
  stairCases?: LegalReviewRequest['stairCases']
  @IsOptional()
  @IsIn(['평지', '경사지', '하천', '철도', '기타'])
  oppositeTerrain?: LegalReviewRequest['oppositeTerrain']
  @IsOptional()
  @IsIn([
    '무대체폐지',
    '후속미확보',
    '구법검토',
    '잔존근거',
    '이동',
    '분할',
    '번호재사용',
  ])
  repeal?: LegalReviewRequest['repeal']
  @IsIn(['신축']) action: '신축'
  @ValidateIf(nullable) @Matches(day) @IsDateString({strict: true}) asOf:
    string | null
  @ValidateIf(nullable) @Matches(/^\d{7}$/) jurisdiction: string | null
  @ValidateIf(nullable)
  @IsArray()
  @ArrayMaxSize(10)
  @ArrayUnique()
  @Length(1, 60, {each: true})
  @Matches(/\S/, {each: true})
  zones: string[] | null
  @ValidateIf(nullable)
  @Transform(({value}) => normalizeNames(value))
  @IsArray()
  @ArrayMaxSize(20)
  @ArrayUnique()
  @Length(1, 80, {each: true})
  @Matches(/^(?!합\s*산$)(?=[\s\S]*\S)/, {each: true, message: '예약용도'})
  uses: string[] | null
  @IsOptional() @Length(1, 200) parcel?: string | null
  @IsOptional() @Length(1, 200) address?: string | null
  @IsOptional() @IsNumber() @Min(0) siteM2?: number | null
  @IsOptional() @IsNumber() @Min(0) buildingM2?: number | null
  @IsOptional() @IsNumber() @Min(0) grossM2?: number | null
  @IsOptional() @IsNumber() @Min(0) farAreaM2?: number | null
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsNumber({}, {each: true})
  @Min(0, {each: true})
  zoneAreasM2?: number[] | null
  @IsOptional() @IsNumber() @Min(0) sharedM2?: number | null
  @IsOptional() @Matches(day) @IsDateString({strict: true}) eventDate?:
    string | null
  @IsOptional() @Length(1, 80) districtPlan?: string | null
  @IsOptional() @Length(1, 200) notice?: string | null
  @IsOptional() @Length(1, 40) size?: string | null
  @IsOptional() @IsString() @Length(1, 100) previousRunId?: string | null
  @IsOptional() @Length(1, 200) changeReason?: string | null
  @ValidateIf((_, v) => v !== undefined)
  @IsInt()
  @Min(1)
  @Max(2000)
  nodeBudget?: number
}
const unavailable = () =>
  new HttpException(
    {
      error: {
        code: '원장접근불가',
        message: '검증된 항목 버전과 검색 세대를 확인해 주세요.',
        retryable: true,
      },
      nextCursor: null,
    },
    503,
  )
@Controller('legal')
export class ReviewController {
  constructor(private readonly db: DataSource) {}
  @Post('reviews')
  @HttpCode(200)
  async review(@Body() dto: ReviewDto): Promise<LegalReviewResponse> {
    const data = await loadCatalog(this.db).catch(() => undefined)
    if (!data) throw unavailable()
    return explore(data, dto)
  }
}
