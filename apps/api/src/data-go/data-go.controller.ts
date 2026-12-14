import type {LandUseActivity, LandUseLaw, LandUseRegulation} from '@archi/types'
import {Body, Controller, HttpCode, Post} from '@nestjs/common'
import {
  ApiBadGatewayResponse,
  ApiBadRequestResponse,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger'
import {LandUseActivitiesQueryDto} from './dto/land-use-activities-query.dto'
import {LandUseActivityDto} from './dto/land-use-activity.dto'
import {LandUseLawDto} from './dto/land-use-law.dto'
import {LandUseLawsQueryDto} from './dto/land-use-laws-query.dto'
import {LandUseRegulationDto} from './dto/land-use-regulation.dto'
import {LandUseRegulationsQueryDto} from './dto/land-use-regulations-query.dto'
import {DataGoService} from './data-go.service'

const BAD_GATEWAY =
  '공공데이터포털 서버에 연결하지 못했습니다 / 공공데이터포털 응답 형식이 올바르지 않습니다 / 공공데이터포털이 오류로 응답했습니다(포털이 보낸 메시지와 코드로 바뀜)'

@ApiTags('토지이용규제')
@Controller()
export class DataGoController {
  constructor(private readonly dataGoService: DataGoService) {}

  @Post('/land-use-laws')
  @HttpCode(200)
  @ApiOperation({
    summary: '토지이용규제 법령정보 조회',
    description:
      '공공데이터포털 토지이용규제법령정보서비스로 시군구의 지역지구별 토지이용을 규제하는 법령 조문을 가져온다. 법률·시행령·시행규칙과 해당 시군구 조례가 섞여 온다. 완전히 같은 조문이 여러 번 오면 하나로 줄인다. 조문이 없으면 빈 배열을 돌려준다.',
  })
  @ApiOkResponse({type: [LandUseLawDto]})
  @ApiBadRequestResponse({description: '시군구코드·지역지구코드 형식이 올바르지 않음'})
  @ApiInternalServerErrorResponse({description: 'DATA_GO_KR_KEY가 설정되지 않았습니다'})
  @ApiBadGatewayResponse({description: BAD_GATEWAY})
  async getLandUseLaws(@Body() dto: LandUseLawsQueryDto): Promise<LandUseLaw[]> {
    return this.dataGoService.getLandUseLaws(dto)
  }

  @Post('/land-use-regulations')
  @HttpCode(200)
  @ApiOperation({
    summary: '토지이용규제 행위제한정보 조회',
    description:
      '공공데이터포털 토지이용규제정보서비스로 시군구의 지역지구별 토지이용행위(건축 등) 가능여부와 조건·예외사항을 가져온다. 지역지구마다 한 건을 돌려주고, 그 지역지구에 해당 행위의 규제 정보가 없으면 acts가 빈 배열이다. 토지이용행위명은 토지이용행위 검색 결과와 정확히 같아야 한다.',
  })
  @ApiOkResponse({type: [LandUseRegulationDto]})
  @ApiBadRequestResponse({description: '시군구코드·지역지구코드·토지이용행위명 형식이 올바르지 않음'})
  @ApiInternalServerErrorResponse({description: 'DATA_GO_KR_KEY가 설정되지 않았습니다'})
  @ApiBadGatewayResponse({description: BAD_GATEWAY})
  async getLandUseRegulations(
    @Body() dto: LandUseRegulationsQueryDto,
  ): Promise<LandUseRegulation[]> {
    return this.dataGoService.getLandUseRegulations(dto)
  }

  @Post('/land-use-activities')
  @HttpCode(200)
  @ApiOperation({
    summary: '토지이용행위 검색',
    description:
      '공공데이터포털 토지이용규제정보서비스로 이름에 검색어가 들어간 토지이용행위를 찾는다. 행위제한정보 조회에 넘길 행위명을 고르는 데 쓴다. 찾은 행위가 없으면 빈 배열을 돌려준다.',
  })
  @ApiOkResponse({type: [LandUseActivityDto]})
  @ApiBadRequestResponse({description: '토지이용행위명이 비어 있음'})
  @ApiInternalServerErrorResponse({description: 'DATA_GO_KR_KEY가 설정되지 않았습니다'})
  @ApiBadGatewayResponse({description: BAD_GATEWAY})
  async getLandUseActivities(
    @Body() dto: LandUseActivitiesQueryDto,
  ): Promise<LandUseActivity[]> {
    return this.dataGoService.getLandUseActivities(dto)
  }
}
