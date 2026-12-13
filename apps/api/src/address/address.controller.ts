import {Body, Controller, Get, Header, Post, Query} from '@nestjs/common'
import {ApiBadRequestResponse, ApiTags} from '@nestjs/swagger'
import type {AddressSearchResult} from '@archi/types'
import {AddressService} from './address.service'
import {fromPopup, popupResultPage} from './juso-popup'
import {JusoPopupResultDto} from './juso-popup-result.dto'
import {SearchAddressDto} from './search-address.dto'

@ApiTags('주소')
@Controller('addresses')
export class AddressController {
  constructor(private readonly address: AddressService) {}

  @Get()
  search(@Query() {keyword, page, size}: SearchAddressDto): Promise<AddressSearchResult> {
    return this.address.search(keyword, page, size)
  }

  /** 주소 검색 팝업 결과 수신(juso.go.kr이 호출, HTML) */
  @Post('popup')
  @Header('Content-Type', 'text/html; charset=utf-8')
  @ApiBadRequestResponse({description: 'Bad Request'})
  popupResult(@Body() result: JusoPopupResultDto): string {
    return popupResultPage(fromPopup(result))
  }
}
