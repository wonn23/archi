import type {LandUseLaw} from '@archi/types'
import {Controller, Get, Query} from '@nestjs/common'
import {ApiOkResponse, ApiOperation, ApiTags} from '@nestjs/swagger'
import {LandUseLawDto} from './dto/land-use-law.dto'
import {LandUseLawsQueryDto} from './dto/land-use-laws-query.dto'
import {LandUseLawsService} from './land-use-laws.service'

@ApiTags('토지이용규제')
@Controller('land-use-laws')
export class LandUseLawsController {
  constructor(private readonly landUseLaws: LandUseLawsService) {}

  @Get()
  @ApiOperation({
    summary: '토지이용규제 법령정보 조회',
    description:
      '토지이음 luLawInfo로 시군구의 지역지구별 토지이용을 규제하는 법령 조문을 항·호·목과 별표 내용까지 가져온다. 법률·시행령·시행규칙과 해당 시군구 조례가 섞여 온다. 완전히 같은 항목이 여러 번 오면 하나로 줄인다. 조문이 없으면 빈 배열을 돌려준다.',
  })
  @ApiOkResponse({type: [LandUseLawDto]})
  async getLandUseLaws(
    @Query() dto: LandUseLawsQueryDto,
  ): Promise<LandUseLaw[]> {
    return this.landUseLaws.getLandUseLaws(dto)
  }
}
