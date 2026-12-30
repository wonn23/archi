import {ReviewService} from '@/rule/review/review.service'
import {ReviewDto} from '@/rule/review/review.dto'
import type {RuleRow, RuleSetDetail, RuleSetSummary} from '@archi/types'
import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Query,
} from '@nestjs/common'
import {ApiOperation, ApiTags} from '@nestjs/swagger'
import {
  RuleSetParamDto,
  RuleSetStatusChangeDto,
  RulesQueryDto,
} from './dto/rule-set.dto'
import {RuleSetsService} from './rule-sets.service'

@ApiTags('규칙 확인')
@Controller()
export class RuleSetsController {
  constructor(
    private readonly ruleSetsService: RuleSetsService,
    private readonly reviews: ReviewService,
  ) {}

  @Patch('/rules/:id/review')
  @ApiOperation({summary: '개별 규칙 검수 결과 저장'})
  async changeReview(
    @Param() param: RuleSetParamDto,
    @Body() dto: ReviewDto,
    @Headers('x-review-key') key?: string,
  ) {
    const {id} = param
    await this.reviews.change(id, dto, key)
  }

  @Get('/rules/:id/reviews')
  @ApiOperation({summary: '개별 규칙 검수 이력 조회'})
  history(
    @Param() param: RuleSetParamDto,
    @Headers('x-review-key') key?: string,
  ) {
    const {id} = param
    return this.reviews.history(id, key)
  }

  @Get('/rules')
  @ApiOperation({
    summary: '한 종류의 규칙 전체 조회',
    description:
      '저장된 규칙의 조건과 값을 문장으로 옮겨 원문 발췌와 함께 돌려준다. 초안도 들어 있다.',
  })
  async getRules(@Query() dto: RulesQueryDto): Promise<RuleRow[]> {
    const {type} = dto
    return this.ruleSetsService.getRules(type)
  }

  @Get('/rule-sets')
  @ApiOperation({
    summary: '규칙 묶음 목록 조회',
    description:
      '한 지역의 한 종류 규칙이 한 묶음이다. 확인 상태와 확인한 사람을 돌려준다.',
  })
  async getRuleSets(): Promise<RuleSetSummary[]> {
    return this.ruleSetsService.getRuleSets()
  }

  @Get('/rule-sets/:id')
  @ApiOperation({
    summary: '규칙 묶음 하나의 규칙과 근거 원문 조회',
  })
  async getRuleSet(@Param() dto: RuleSetParamDto): Promise<RuleSetDetail> {
    const {id} = dto
    return this.ruleSetsService.getRuleSet(id)
  }

  @Patch('/rule-sets/:id/status')
  @ApiOperation({
    summary: '규칙 묶음을 원문과 대조했다고 적거나 초안으로 되돌림',
    description: '규칙의 값은 바꾸지 않는다.',
  })
  async changeStatus(
    @Param() param: RuleSetParamDto,
    @Body() dto: RuleSetStatusChangeDto,
  ): Promise<void> {
    const {id} = param
    await this.ruleSetsService.changeStatus(id, dto)
  }
}
