import type {
  LandCharacteristic,
  LandRegister,
  LandUsePlan,
  Parcel,
  ParcelZonings,
} from '@archi/types'
import {Controller, Get, Query} from '@nestjs/common'
import {ApiOkResponse, ApiOperation, ApiTags} from '@nestjs/swagger'
import {LandCharacteristicDto} from './dto/land-characteristic.dto'
import {LandCharacteristicsQueryDto} from './dto/land-characteristics-query.dto'
import {LandRegisterDto} from './dto/land-register.dto'
import {LandRegistersQueryDto} from './dto/land-registers-query.dto'
import {LandUsePlanDto} from './dto/land-use-plan.dto'
import {LandUsePlansQueryDto} from './dto/land-use-plans-query.dto'
import {ParcelQueryDto} from './dto/parcel-query.dto'
import {ParcelDto, ParcelZoningsDto} from './dto/parcel-zonings.dto'
import {VworldService} from './vworld.service'

@ApiTags('토지')
@Controller()
export class VworldController {
  constructor(private readonly vworldService: VworldService) {}

  @Get('/land-characteristics')
  @ApiOperation({
    summary: '토지특성 조회',
    description:
      '브이월드 토지특성속성조회 API로 필지의 면적·지목·용도지역·지형·도로접면·공시지가를 가져온다. 여러 기록 중 기준연도·기준월이 가장 늦고, 같으면 데이터기준일자가 가장 늦은 한 건을 돌려준다.',
  })
  @ApiOkResponse({type: LandCharacteristicDto})
  async getLandCharacteristics(
    @Query() dto: LandCharacteristicsQueryDto,
  ): Promise<LandCharacteristic> {
    return this.vworldService.getLandCharacteristics(dto)
  }

  @Get('/land-use-plans')
  @ApiOperation({
    summary: '토지이용계획 조회',
    description:
      '브이월드 토지이용계획속성조회 API로 필지에 걸린 용도지역·지구·구역 목록과 각각의 저촉여부(포함·저촉·접합)를 가져온다. 저촉여부코드를 주면 그 저촉여부의 계획만 돌려준다. 걸린 계획이 없으면 빈 배열을 돌려준다.',
  })
  @ApiOkResponse({type: [LandUsePlanDto]})
  async getLandUsePlans(
    @Query() dto: LandUsePlansQueryDto,
  ): Promise<LandUsePlan[]> {
    return this.vworldService.getLandUsePlans(dto)
  }

  @Get('/land-registers')
  @ApiOperation({
    summary: '토지임야 조회',
    description:
      '브이월드 토지임야목록조회 API로 필지의 토지(임야)대장 정보(대장구분·지목·면적·소유구분·공유인수·축척)를 가져온다. 소유자 개인정보는 들어 있지 않다. 여러 기록이 오면 데이터기준일자가 가장 늦은 한 건을 돌려준다.',
  })
  @ApiOkResponse({type: LandRegisterDto})
  async getLandRegister(
    @Query() dto: LandRegistersQueryDto,
  ): Promise<LandRegister> {
    return this.vworldService.getLandRegister(dto)
  }

  @Get('/continuous-cadastral-map')
  @ApiOperation({
    summary: '필지 경계 조회',
    description:
      '브이월드 연속지적도(LP_PA_CBND_BUBUN)에서 PNU로 필지의 지번·주소·지가와 경계(GeoJSON, EPSG:5179 m 좌표)를 가져온다.',
  })
  @ApiOkResponse({type: ParcelDto})
  async getContinuousCadastralMap(
    @Query() dto: ParcelQueryDto,
  ): Promise<Parcel> {
    return this.vworldService.getParcel(dto)
  }

  @Get('/parcel-zonings')
  @ApiOperation({
    summary: '필지·용도지역 경계 조회',
    description:
      '필지 경계와, 그 경계 상자에 걸친 도시지역·관리지역·농림지역·자연환경보전지역 구역(브이월드 LT_C_UQ111~114)을 함께 가져온다. 복수용도지역의 면적 비율로 건폐율·용적률을 계산하는 입력이다.',
  })
  @ApiOkResponse({type: ParcelZoningsDto})
  async getParcelZonings(@Query() dto: ParcelQueryDto): Promise<ParcelZonings> {
    return this.vworldService.getParcelZonings(dto)
  }
}
