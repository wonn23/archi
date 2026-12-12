import {BadGatewayException, BadRequestException, Controller, Get, Query} from '@nestjs/common'
import type {AddressSearchResult} from '@archi/types'
import {JusoError, KeywordError} from './juso'
import {JusoService} from './juso.service'
import {SearchAddressDto} from './search-address.dto'

@Controller('addresses')
export class AddressController {
  constructor(private readonly juso: JusoService) {}

  @Get()
  async search(@Query() {keyword, page, size}: SearchAddressDto): Promise<AddressSearchResult> {
    try {
      return await this.juso.search(keyword, page, size)
    } catch (e) {
      if (e instanceof KeywordError) throw new BadRequestException(e.message)
      if (e instanceof JusoError) throw new BadGatewayException(e.message)
      throw e
    }
  }
}
