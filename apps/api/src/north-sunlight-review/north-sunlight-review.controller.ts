import type {NorthSunlightReview} from '@archi/types'
import {Controller, Get, Query} from '@nestjs/common'
import {ApiOkResponse, ApiOperation, ApiTags} from '@nestjs/swagger'
import {NorthSunlightReviewDto} from './dto/north-sunlight-review.dto'
import {NorthSunlightReviewQueryDto} from './dto/north-sunlight-review-query.dto'
import {NorthSunlightReviewService} from './north-sunlight-review.service'

@ApiTags('정북 일조 판정')
@Controller()
export class NorthSunlightReviewController {
  constructor(private readonly northSunlightReviewService: NorthSunlightReviewService) {}

  @Get('/north-sunlight-review')
  @ApiOperation({
    summary: '정북 일조 높이제한 적합 판정',
    description:
      '브이월드로 대지의 법정동·용도지역을 읽고, 관할 건축조례의 정북방향 일조 조문(건축법 제61조제1항 위임)으로 필요 이격거리를 계산해 설계값과 비교한다. 전용·일반주거지역이 아니면 해당없음이다. 조건부 단서(아파트 등)가 미정이면 두 경우를 모두 계산해 결과가 갈릴 때 검토필요로, 재량(할 수 있다) 면제나 원문 대조 전(DRAFT) 근거도 검토필요로 돌려준다.',
  })
  @ApiOkResponse({type: NorthSunlightReviewDto})
  async review(@Query() dto: NorthSunlightReviewQueryDto): Promise<NorthSunlightReview> {
    return this.northSunlightReviewService.review(dto)
  }
}
