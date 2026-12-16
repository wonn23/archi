import {JusoSearchRequestDto} from '@/juso/dto/juso-search-request.dto'
import {JusoSearchResultDto} from '@/juso/dto/juso-search-result.dto'
import {Body, Controller, Get, Header, Post, Query} from '@nestjs/common'
import {
  ApiBadGatewayResponse,
  ApiBadRequestResponse,
  ApiConsumes,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiProduces,
  ApiTags,
} from '@nestjs/swagger'
import {JusoPopupResultDto} from './dto/juso-popup-result.dto'
import {JusoService} from './juso.service'
import {fromPopup, popupResultPage} from './utils/juso-popup'

// juso.go.kr이 선택 결과를 POST하는 경로(아래 popupResult).
const POPUP_RETURN_PATH = '/api/addresses/popup'

@ApiTags('주소')
@Controller('addresses')
export class JusoController {
  constructor(private readonly juso: JusoService) {}

  @Get('search')
  @ApiOperation({
    summary: '주소 검색',
    description:
      '검색어로 juso.go.kr 주소 검색 API를 호출해 도로명·지번 주소 목록을 돌려준다.',
  })
  @ApiOkResponse({type: JusoSearchResultDto})
  @ApiBadRequestResponse({description: '요청 형식이 올바르지 않음'})
  @ApiInternalServerErrorResponse({
    description: 'JUSO_GO_KR_POPUP_KEY가 설정되지 않았습니다',
  })
  @ApiBadGatewayResponse({
    description: 'juso.go.kr 서버에 연결하지 못했습니다',
  })
  search(@Query() request: JusoSearchRequestDto): Promise<JusoSearchResultDto> {
    return this.juso.search(request)
  }

  @Get('popup')
  @Header('Content-Type', 'text/html; charset=utf-8')
  @ApiOperation({
    summary: '주소 검색 팝업 열기',
    description:
      'web이 팝업 창으로 여는 페이지. 승인키와 returnUrl을 juso.go.kr 팝업 API로 POST하는 폼을 바로 제출하는 HTML을 돌려준다.',
  })
  @ApiProduces('text/html')
  @ApiOkResponse({description: 'juso.go.kr 주소 검색 화면으로 넘어가는 HTML'})
  @ApiInternalServerErrorResponse({
    description: 'JUSO_GO_KR_POPUP_KEY가 설정되지 않았습니다',
  })
  popupOpen(): string {
    return this.juso.popupPage(POPUP_RETURN_PATH)
  }

  @Post('popup')
  @Header('Content-Type', 'text/html; charset=utf-8')
  @ApiOperation({
    summary: '주소 검색 팝업 결과 수신',
    description:
      'juso.go.kr 팝업이 선택 결과를 form-urlencoded로 POST한다. 결과를 PNU가 든 Address로 바꿔 팝업을 연 창에 postMessage로 보내고 창을 닫는 HTML을 돌려준다.',
  })
  @ApiConsumes('application/x-www-form-urlencoded')
  @ApiProduces('text/html')
  @ApiOkResponse({description: '주소를 postMessage로 보내고 창을 닫는 HTML'})
  @ApiBadRequestResponse({description: '팝업 결과 형식이 올바르지 않음'})
  popupResult(@Body() result: JusoPopupResultDto): string {
    return popupResultPage(fromPopup(result))
  }
}
