import {Body, Controller, Get, Header, Post} from '@nestjs/common'
import {ApiBadRequestResponse, ApiTags} from '@nestjs/swagger'
import {AddressService} from './address.service'
import {fromPopup, popupResultPage} from './utils/juso-popup'
import {JusoPopupResultDto} from './dto/juso-popup-result.dto'

// juso.go.kr이 선택 결과를 POST하는 경로(아래 popupResult).
const POPUP_RETURN_PATH = '/api/addresses/popup'

@ApiTags('주소')
@Controller('addresses')
export class AddressController {
  constructor(private readonly address: AddressService) {}

  /** 주소 검색 팝업 열기(web이 팝업 창으로 엶, HTML) */
  @Get('popup')
  @Header('Content-Type', 'text/html; charset=utf-8')
  popupOpen(): string {
    return this.address.popupPage(POPUP_RETURN_PATH)
  }

  /** 주소 검색 팝업 결과 수신(juso.go.kr이 호출, HTML) */
  @Post('popup')
  @Header('Content-Type', 'text/html; charset=utf-8')
  @ApiBadRequestResponse({description: 'Bad Request'})
  popupResult(@Body() result: JusoPopupResultDto): string {
    return popupResultPage(fromPopup(result))
  }
}
