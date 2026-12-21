import type {
  BuildingOrdinanceClauseRow,
  RegulationLimitRuleRow,
  RegulationLimits,
} from '@archi/types'
import {Controller, Get, Query} from '@nestjs/common'
import {ApiOkResponse, ApiOperation, ApiTags} from '@nestjs/swagger'
import {BuildingOrdinanceClauseRowDto} from './dto/building-ordinance-clause-row.dto'
import {RegulationLimitsDto} from './dto/regulation-limits.dto'
import {RegulationLimitsQueryDto} from './dto/regulation-limits-query.dto'
import {RegulationLimitsService} from './regulation-limits.service'

@ApiTags('법정 한도')
@Controller()
export class RegulationLimitsController {
  constructor(
    private readonly regulationLimitsService: RegulationLimitsService,
  ) {}

  @Get('/regulation-limits')
  @ApiOperation({
    summary: '건폐율·용적률 법정 한도 조회',
    description:
      '브이월드 토지이용계획·토지특성·토지대장으로 대지의 용도지역과 면적을 읽고, 규칙 테이블(국토계획법 시행령·도시·군계획조례)에서 용도지역별 건폐율·용적률 한도와 근거 조문을 돌려준다. 조례는 시행령 위임 범위 안인지 확인한 뒤 둘 중 작은 값을 쓴다. 규칙이 없거나, 용도지역이 둘 이상이거나, 지구단위계획구역·도시·군계획시설 등이 걸리면 검토필요로 돌려준다. 설계안과의 적합 판정은 하지 않는다.',
  })
  @ApiOkResponse({type: RegulationLimitsDto})
  async getRegulationLimits(
    @Query() dto: RegulationLimitsQueryDto,
  ): Promise<RegulationLimits> {
    return this.regulationLimitsService.getRegulationLimits(dto)
  }

  @Get('/regulation-limit-rules')
  @ApiOperation({
    summary: '건폐율·용적률 규칙 테이블 조회',
    description:
      '법정 한도 산출에 쓰는 규칙(시행령·조례)을 폐기된 것을 빼고 모두 돌려준다.',
  })
  async getRegulationLimitRules(): Promise<RegulationLimitRuleRow[]> {
    return this.regulationLimitsService.getRegulationLimitRules()
  }

  @Get('/building-ordinance-clauses')
  @ApiOperation({
    summary: '건축조례 조문 테이블 조회',
    description:
      '지자체 건축조례에서 읽은 일조·높이·층수 등의 조문 레코드를 폐기된 것을 빼고 모두 돌려준다.',
  })
  @ApiOkResponse({type: [BuildingOrdinanceClauseRowDto]})
  async getBuildingOrdinanceClauses(): Promise<BuildingOrdinanceClauseRow[]> {
    return this.regulationLimitsService.getBuildingOrdinanceClauses()
  }
}
