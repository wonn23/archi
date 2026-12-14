import type {LandCharacteristic, LandRegister, LandUsePlan} from '@archi/types'
import {Body, Controller, HttpCode, Post} from '@nestjs/common'
import {
  ApiBadGatewayResponse,
  ApiBadRequestResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger'
import {LandCharacteristicDto} from './dto/land-characteristic.dto'
import {LandCharacteristicsQueryDto} from './dto/land-characteristics-query.dto'
import {LandRegisterDto} from './dto/land-register.dto'
import {LandRegistersQueryDto} from './dto/land-registers-query.dto'
import {LandUsePlanDto} from './dto/land-use-plan.dto'
import {LandUsePlansQueryDto} from './dto/land-use-plans-query.dto'
import {VworldService} from './vworld.service'

@ApiTags('토지')
@Controller()
export class VworldController {
  constructor(private readonly vworldService: VworldService) {}

  @Post('/land-characteristics')
  @HttpCode(200)
  @ApiOperation({
    summary: '토지특성 조회',
    description:
      '브이월드 토지특성속성조회 API로 필지의 면적·지목·용도지역·지형·도로접면·공시지가를 가져온다. 여러 기록 중 기준연도·기준월이 가장 늦고, 같으면 데이터기준일자가 가장 늦은 한 건을 돌려준다.',
  })
  @ApiOkResponse({type: LandCharacteristicDto})
  @ApiBadRequestResponse({description: 'PNU·기준연도 형식이 올바르지 않음'})
  @ApiNotFoundResponse({description: '토지특성 정보를 찾을 수 없습니다'})
  @ApiInternalServerErrorResponse({description: 'VWORLD_KR_KEY가 설정되지 않았습니다'})
  @ApiBadGatewayResponse({
    description:
      '브이월드 서버에 연결하지 못했습니다 / 브이월드 응답 형식이 올바르지 않습니다 / 브이월드가 오류로 응답했습니다(브이월드가 보낸 메시지와 코드로 바뀜)',
  })
  async getLandCharacteristics(
    @Body() dto: LandCharacteristicsQueryDto,
  ): Promise<LandCharacteristic> {
    return this.vworldService.getLandCharacteristics(dto)
  }

  @Post('/land-use-plans')
  @HttpCode(200)
  @ApiOperation({
    summary: '토지이용계획 조회',
    description:
      '브이월드 토지이용계획속성조회 API로 필지에 걸린 용도지역·지구·구역 목록과 각각의 저촉여부(포함·저촉·접합)를 가져온다. 저촉여부코드를 주면 그 저촉여부의 계획만 돌려준다. 걸린 계획이 없으면 빈 배열을 돌려준다.',
  })
  @ApiOkResponse({type: [LandUsePlanDto]})
  @ApiBadRequestResponse({description: 'PNU·저촉여부코드 형식이 올바르지 않음'})
  @ApiInternalServerErrorResponse({description: 'VWORLD_KR_KEY가 설정되지 않았습니다'})
  @ApiBadGatewayResponse({
    description:
      '브이월드 서버에 연결하지 못했습니다 / 브이월드 응답 형식이 올바르지 않습니다 / 브이월드가 오류로 응답했습니다(브이월드가 보낸 메시지와 코드로 바뀜)',
  })
  async getLandUsePlans(
    @Body() dto: LandUsePlansQueryDto,
  ): Promise<LandUsePlan[]> {
    return this.vworldService.getLandUsePlans(dto)
  }

  @Post('/land-registers')
  @HttpCode(200)
  @ApiOperation({
    summary: '토지임야 조회',
    description:
      '브이월드 토지임야목록조회 API로 필지의 토지(임야)대장 정보(대장구분·지목·면적·소유구분·공유인수·축척)를 가져온다. 소유자 개인정보는 들어 있지 않다. 여러 기록이 오면 데이터기준일자가 가장 늦은 한 건을 돌려준다.',
  })
  @ApiOkResponse({type: LandRegisterDto})
  @ApiBadRequestResponse({description: 'PNU 형식이 올바르지 않음'})
  @ApiNotFoundResponse({description: '토지임야 정보를 찾을 수 없습니다'})
  @ApiInternalServerErrorResponse({description: 'VWORLD_KR_KEY가 설정되지 않았습니다'})
  @ApiBadGatewayResponse({
    description:
      '브이월드 서버에 연결하지 못했습니다 / 브이월드 응답 형식이 올바르지 않습니다 / 브이월드가 오류로 응답했습니다(브이월드가 보낸 메시지와 코드로 바뀜)',
  })
  async getLandRegister(
    @Body() dto: LandRegistersQueryDto,
  ): Promise<LandRegister> {
    return this.vworldService.getLandRegister(dto)
  }
}
