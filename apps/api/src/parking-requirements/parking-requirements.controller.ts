import type {ParkingRequirement, ParkingRequirementRules} from '@archi/types'
import {Controller, Get, Query} from '@nestjs/common'
import {ApiOkResponse, ApiOperation, ApiTags} from '@nestjs/swagger'
import {ParkingRequirementQueryDto} from './dto/parking-requirement-query.dto'
import {ParkingRequirementRulesDto} from './dto/parking-requirement-rules.dto'
import {ParkingRequirementDto} from './dto/parking-requirement.dto'
import {ParkingRequirementsService} from './parking-requirements.service'

@ApiTags('부설주차장')
@Controller()
export class ParkingRequirementsController {
  constructor(
    private readonly parkingRequirementsService: ParkingRequirementsService,
  ) {}

  @Get('/parking-requirement')
  @ApiOperation({
    summary: '부설주차장 최소 대수 산출',
    description:
      'PNU로 대지의 법정동과 용도지역을 읽고, 규칙 테이블의 관할 주차장 조례로 용도·시설면적에 맞는 최소 대수와 계산식·근거 조문을 돌려준다. 관할 조례가 테이블에 없으면 주차장법 시행령 별표 1로 계산한 참고값을 확인필요로 돌려준다. 세대·홀·타석·정원으로 정하는 용도는 대수를 비우고 확인필요로 둔다. 한 가지 용도의 신축만 다루며 복합용도·증축·용도변경·기계식주차장은 계산하지 않는다.',
  })
  @ApiOkResponse({type: ParkingRequirementDto})
  async getParkingRequirement(
    @Query() dto: ParkingRequirementQueryDto,
  ): Promise<ParkingRequirement> {
    return this.parkingRequirementsService.getParkingRequirement(dto)
  }

  @Get('/parking-requirement-rules')
  @ApiOperation({
    summary: '부설주차장 설치기준 규칙 테이블 조회',
    description:
      '최소 대수 산출에 쓰는 규칙(주차장법 시행령 별표 1·지자체 주차장 조례)을 폐기된 것을 빼고 모두 돌려준다. 설치기준을 규칙으로 옮기지 못한 조례는 uncollected에 사유와 함께 담는다.',
  })
  @ApiOkResponse({type: ParkingRequirementRulesDto})
  async getParkingRequirementRules(): Promise<ParkingRequirementRules> {
    return this.parkingRequirementsService.getParkingRequirementRules()
  }
}
