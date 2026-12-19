import {OrdinanceSearchRequestDto} from '@/ordinance/dto/ordinance-search-request.dto'
import {Controller, Get, Query} from '@nestjs/common'
import {ApiOperation, ApiTags} from '@nestjs/swagger'
import type {OrdinanceSearchItem} from '@/ordinance/utils/ordinance'
import {OrdinanceService} from './ordinance.service'
import {OrdinanceDetailDto} from '@/ordinance/dto/ordinance-detail.dto'

@ApiTags('자치법규')
@Controller('ordinances')
export class OrdinanceController {
  constructor(private readonly ordinance: OrdinanceService) {}

  @Get()
  @ApiOperation({
    summary: '자치 법규 목록 조회',
  })
  async getOrdinanceList(
    @Query() dto: OrdinanceSearchRequestDto,
  ): Promise<OrdinanceSearchItem[]> {
    const {items} = await this.ordinance.search(dto)
    return items
  }

  @Get('detail')
  @ApiOperation({
    summary: '자치법규 본문 조회',
  })
  getOrdinanceDetail(@Query() dto: OrdinanceDetailDto) {
    return this.ordinance.getDetail(dto)
  }
}
