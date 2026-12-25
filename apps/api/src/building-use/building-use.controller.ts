import type {ReviewItem} from '@archi/types'
import {Controller, Get, Query} from '@nestjs/common'
import {ApiOkResponse, ApiOperation, ApiTags} from '@nestjs/swagger'
import {ReviewItemDto} from '@/common/dto/review-item.dto'
import {BuildingUseService} from './building-use.service'
import {BuildingUseReviewQueryDto} from './dto/building-use-review-query.dto'

@ApiTags('건물 용도')
@Controller('building-use-review')
export class BuildingUseController {
  constructor(private readonly buildingUseService: BuildingUseService) {}

  @Get()
  @ApiOperation({
    summary: '용도지역의 건축제한에 건물 용도가 맞는지 검토',
    description:
      'PNU로 대지의 용도지역을 읽고, 기준일에 시행 중인 국토계획법 시행령 제71조와 별표 2~22로 건물 용도가 적합한지 돌려준다. 시행령이 조례에 맡긴 용도, 지구단위계획구역처럼 다른 제한이 겹친 대지, 개정돼 해석을 다시 확인해야 하는 별표는 적합이나 부적합으로 단정하지 않고 확인필요로 둔다. 용도지역마다 결과가 다르거나 입력값으로 가릴 수 없는 조건이 있으면 경우별 결과를 직접판단으로 돌려준다.',
  })
  @ApiOkResponse({type: ReviewItemDto})
  async getBuildingUseReview(
    @Query() dto: BuildingUseReviewQueryDto,
  ): Promise<ReviewItem> {
    return this.buildingUseService.getBuildingUseReview(dto)
  }
}
