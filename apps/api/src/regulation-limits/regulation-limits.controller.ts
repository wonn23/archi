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
      '단일 용도지역에서 기준일 근거가 검증된 일반 상한과 건축면적·용적률 산정용 연면적을 각각 비교합니다. 전체 연면적은 입력 검증에만 사용합니다. 복수 지역 또는 미확인 지표는 지역별 참고값만 제공합니다. 인허가 적합 판정은 하지 않습니다.',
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
