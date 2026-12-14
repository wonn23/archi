import type {LandUseLaw} from '@archi/types'
import {Body, Controller, HttpCode, Post} from '@nestjs/common'
import {
  ApiBadGatewayResponse,
  ApiBadRequestResponse,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger'
import {LandUseLawDto} from './dto/land-use-law.dto'
import {LandUseLawsQueryDto} from './dto/land-use-laws-query.dto'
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
}
