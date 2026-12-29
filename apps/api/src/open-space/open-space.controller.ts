import type {OpenSpaceReview} from '@archi/types'
import {Controller, Get, Query} from '@nestjs/common'
import {ApiOkResponse, ApiOperation, ApiTags} from '@nestjs/swagger'
import {OpenSpaceReviewDto} from './dto/open-space-review.dto'
import {OpenSpaceReviewQueryDto} from './dto/open-space-review-query.dto'
import {OpenSpaceService} from './open-space.service'

@ApiTags('공개공지')
@Controller('open-space-review')
export class OpenSpaceController {
  constructor(private readonly openSpaceService: OpenSpaceService) {}

  @Get()
  @ApiOperation({
    summary: '공개공지 설치 대상과 최소 면적 검토',
    description:
      'PNU로 대지의 법정동과 용도지역을 읽고, 규칙 테이블의 건축법 시행령과 관할 건축조례로 공개공지 설치 대상인지와 최소 면적·설치 기준·근거 조문을 돌려준다. 대상 지역과 아닌 지역에 걸치면 경우별 결과를 직접판단으로 돌려주고 고르지 않는다. 관할 조례가 테이블에 없으면 면적을 비우고 확인필요로 둔다. 한 가지 용도만 다루며 완화된 용적률·높이는 계산하지 않는다.',
  })
  @ApiOkResponse({type: OpenSpaceReviewDto})
  async getOpenSpaceReview(
    @Query() dto: OpenSpaceReviewQueryDto,
  ): Promise<OpenSpaceReview> {
    return this.openSpaceService.getOpenSpaceReview(dto)
  }
}
