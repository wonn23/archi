import type {SetbackReview} from '@archi/types'
import {Controller, Get, Query} from '@nestjs/common'
import {ApiOkResponse, ApiOperation, ApiTags} from '@nestjs/swagger'
import {SetbackReviewDto} from './dto/setback-review.dto'
import {SetbackReviewQueryDto} from './dto/setback-review-query.dto'
import {SetbackService} from './setback.service'

@ApiTags('대지 안의 공지')
@Controller('setback-review')
export class SetbackController {
  constructor(private readonly setbackService: SetbackService) {}

  @Get()
  @ApiOperation({
    summary: '건축선과 인접 대지경계선에서 띄어야 할 거리 검토',
    description:
      'PNU로 대지의 법정동과 용도지역을 읽고, 규칙 테이블의 관할 건축조례로 건축선과 인접 대지경계선에서 각각 띄어야 할 거리와 근거 조문을 돌려준다. 세부 용도, 층수, 자동식 소화설비처럼 입력으로 알 수 없는 조건에 따라 거리가 갈리면 경우별 결과를 직접판단으로 돌려주고 고르지 않는다. 관할 조례가 테이블에 없으면 시행령이 정한 범위만 알리고 확인필요로 둔다. 설계안이 거리를 지키는지는 판정하지 않는다.',
  })
  @ApiOkResponse({type: SetbackReviewDto})
  async getSetbackReview(
    @Query() dto: SetbackReviewQueryDto,
  ): Promise<SetbackReview> {
    return this.setbackService.getSetbackReview(dto)
  }
}
