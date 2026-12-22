import type {
  EumDevPermit,
  EumLandUseName,
  EumLaw,
  EumList,
  EumNotice,
  EumRegulation,
  EumZone,
} from '@archi/types'
import {Controller, Get, Query} from '@nestjs/common'
import {ApiOkResponse, ApiOperation, ApiTags} from '@nestjs/swagger'
import {
  EumDevPermitsQueryDto,
  EumLandUseNamesQueryDto,
  EumLawsQueryDto,
  EumNoticesQueryDto,
  EumRegulationsQueryDto,
  EumZonesQueryDto,
} from './dto/eum-query.dto'
import {
  EumDevPermitListDto,
  EumLandUseNameListDto,
  EumLawListDto,
  EumNoticeListDto,
  EumRegulationListDto,
  EumZoneListDto,
} from './dto/eum-response.dto'
import {EumService} from './eum.service'

@ApiTags('토지이음')
@Controller('eum')
export class EumController {
  constructor(private readonly eum: EumService) {}

  @Get('zones')
  @ApiOperation({
    summary: '지역·지구 코드 조회',
    description:
      '토지이음 searchZone. 시군구의 지역지구 코드·이름과 근거 법률을 돌려준다.',
  })
  @ApiOkResponse({type: EumZoneListDto})
  getZones(@Query() query: EumZonesQueryDto): Promise<EumList<EumZone>> {
    return this.eum.getZones(query)
  }

  @Get('laws')
  @ApiOperation({
    summary: '토지이용규제 법령정보 조회',
    description:
      '토지이음 luLawInfo. 지역지구별로 토지이용을 규제하는 법령 내용(조·항·호·목)을 돌려준다.',
  })
  @ApiOkResponse({type: EumLawListDto})
  getLaws(@Query() query: EumLawsQueryDto): Promise<EumList<EumLaw>> {
    return this.eum.getLaws(query)
  }

  @Get('land-use-names')
  @ApiOperation({
    summary: '토지이용행위명 조회',
    description:
      '토지이음 searchLunCd. 행위제한 조회에 쓸 토지이용행위명과 코드를 10건씩 찾는다.',
  })
  @ApiOkResponse({type: EumLandUseNameListDto})
  getLandUseNames(
    @Query() query: EumLandUseNamesQueryDto,
  ): Promise<EumList<EumLandUseName>> {
    return this.eum.getLandUseNames(query)
  }

  @Get('regulations')
  @ApiOperation({
    summary: '토지이용규제 행위제한정보 조회',
    description:
      '토지이음 arLandUseInfo. 지역지구별 토지이용행위 가능여부와 조건을 돌려준다. 토지이용행위명(landUseNm)이나 토지이용행위코드(lunCds) 중 하나를 넣는다.',
  })
  @ApiOkResponse({type: EumRegulationListDto})
  getRegulations(
    @Query() query: EumRegulationsQueryDto,
  ): Promise<EumList<EumRegulation>> {
    return this.eum.getRegulations(query)
  }

  @Get('notices')
  @ApiOperation({
    summary: '고시정보 조회',
    description: '토지이음 arMapList. 기간 안의 고시를 10건씩 돌려준다.',
  })
  @ApiOkResponse({type: EumNoticeListDto})
  getNotices(@Query() query: EumNoticesQueryDto): Promise<EumList<EumNotice>> {
    return this.eum.getNotices(query)
  }

  @Get('dev-permits')
  @ApiOperation({
    summary: '개발 인허가 목록 조회',
    description:
      '토지이음 isDevList. 허가일자의 개발행위 인허가를 30건씩 돌려준다.',
  })
  @ApiOkResponse({type: EumDevPermitListDto})
  getDevPermits(
    @Query() query: EumDevPermitsQueryDto,
  ): Promise<EumList<EumDevPermit>> {
    return this.eum.getDevPermits(query)
  }
}
