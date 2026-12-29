import type {BuildingOrdinanceClauseRow, HeightRegulations} from '@archi/types'
import {Controller, Get, Query} from '@nestjs/common'
import {ApiOkResponse, ApiOperation, ApiTags} from '@nestjs/swagger'
import {BuildingOrdinanceClauseRowDto} from './dto/building-ordinance-clause-row.dto'
import {HeightRegulationsDto} from './dto/height-regulations.dto'
import {HeightRegulationsQueryDto} from './dto/height-regulations-query.dto'
import {HeightRegulationsService} from './height-regulations.service'

@ApiTags('층수·높이')
@Controller()
export class HeightRegulationsController {
  constructor(
    private readonly heightRegulationsService: HeightRegulationsService,
  ) {}

  @Get('/height-regulations')
  @ApiOperation({
    summary: '대지의 층수·높이 관련 조문 조회',
    description:
      '브이월드로 대지의 법정동명을 읽고, 저장해 둔 그 지자체의 지금 시행 중인 건축 조례에서 층수·높이를 제한하는 조문(가로구역별 높이, 일조 높이, 완화·특례 등)을 골라 돌려준다. 건축법·시행령의 높이 제한 조문(법 제60조·제61조, 영 제82조·제86조)도 함께 돌려준다. 미리 모아 둔 조례 조문 중 대지의 용도지역·지구에 맞는 것도 돌려준다. 가로구역별 최고높이처럼 지정·공고로 정하는 숫자는 조문에 없으므로 확인이 필요하다고 안내한다. 조문을 찾아 보여 줄 뿐 적용 여부와 적합 판정은 하지 않는다.',
  })
  @ApiOkResponse({type: HeightRegulationsDto})
  async getHeightRegulations(
    @Query() dto: HeightRegulationsQueryDto,
  ): Promise<HeightRegulations> {
    return this.heightRegulationsService.getHeightRegulations(dto)
  }

  @Get('/building-ordinance-clauses')
  @ApiOperation({
    summary: '일조·높이 조례 조문 목록 조회',
    description:
      '규칙으로 옮겨 둔 전국 조례의 일조·높이·층수 조문을 모두 돌려준다. 초안을 쓰는 환경이면 초안도 들어 있다. 근거 조문이 규칙을 만들 때와 달라졌으면 비고에 적는다.',
  })
  @ApiOkResponse({type: BuildingOrdinanceClauseRowDto, isArray: true})
  async getBuildingOrdinanceClauses(): Promise<BuildingOrdinanceClauseRow[]> {
    return this.heightRegulationsService.getBuildingOrdinanceClauses()
  }
}
