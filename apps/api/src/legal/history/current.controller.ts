import {
  Body,
  Controller,
  HttpCode,
  HttpException,
  Post,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common'
import {DataSource} from 'typeorm'
import type {
  LegalSearchResponse,
  LegalReviewResponse,
  ReviewFreshness,
  LegalRuleStatus,
} from '@archi/types'
import {LegalSchemaGuard} from '@/legal/integrated/legal-schema.guard'
import {ReviewController, ReviewDto} from '@/legal/review/review.controller'
import {
  SearchController,
  DirectSearchDto,
} from '@/legal/search/search.controller'
import {SearchService} from '@/legal/search/search.service'
import {RuleStatusService} from '@/legal/rules/status.service'
import {ValidateIf, Matches} from 'class-validator'
import {freshness, supplement} from './supplement'
export class ScopeDto {
  @ValidateIf((_, v) => v !== null) @Matches(/^\d{7}$/) jurisdiction:
    string | null
}
@Controller('legal')
@UseGuards(LegalSchemaGuard)
export class CurrentController {
  constructor(
    private readonly db: DataSource,
    private readonly searchService: SearchService,
  ) {}
  @Post('freshness')
  @HttpCode(200)
  current(@Body() dto: ScopeDto): Promise<ReviewFreshness> {
    const {jurisdiction} = dto
    return freshness(this.db, jurisdiction)
  }
  @Post('search')
  @HttpCode(200)
  async search(@Body() dto: DirectSearchDto): Promise<LegalSearchResponse> {
    const result = await new SearchController(this.searchService).search(dto)
    return {...result, modelNotice: null}
  }
  @Post('reviews')
  @HttpCode(200)
  async review(@Body() dto: ReviewDto): Promise<LegalReviewResponse> {
    const {jurisdiction} = dto
    const result = await new ReviewController(this.db).review(dto)
    const current = await freshness(this.db, jurisdiction)
    if (current.generationId !== result.generationId)
      throw new HttpException('세대 재확인 필요', 503)
    return supplement(this.db, dto, result, current)
  }
}
@Controller('legal')
@UseGuards(LegalSchemaGuard)
export class RuleStatusController {
  constructor(
    private readonly service: RuleStatusService,
    private readonly db: DataSource,
  ) {}
  @Post('rule-status')
  @HttpCode(200)
  async status(@Body() dto: ReviewDto): Promise<LegalRuleStatus> {
    const {jurisdiction} = dto
    const current = await freshness(this.db, jurisdiction)
    const status = await this.service.read(dto)
    const warnings = current.scopes.flatMap(({scope, topic, holds}) =>
      holds
        .filter((h) => h.key.startsWith('수집/'))
        .map((h) => [topic ?? scope, h.reason, '검수 보류'].join(' · ')),
    )
    return {...status, reasons: [...new Set([...status.reasons, ...warnings])]}
  }
}
export const historyValidation = () =>
  new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
    exceptionFactory: (errors) =>
      new HttpException(
        {
          error: {
            code: '입력오류',
            retryable: false,
            message: errors.some((e) => e.constraints?.matches === '예약용도')
              ? '‘합산’은 자동으로 추가됩니다. 실제 용도만 입력해 주세요.'
              : errors.some((e) => e.property === 'uses')
                ? '용도는 중복 없이 입력해 주세요.'
                : '검색 또는 계획 입력과 날짜·면적 단위를 확인하세요.',
          },
          nextCursor: null,
        },
        400,
      ),
  })
