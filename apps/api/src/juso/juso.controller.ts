import {JusoSearchRequestDto} from '@/juso/dto/juso-search-request.dto'
import {JusoSearchResultDto} from '@/juso/dto/juso-search-result.dto'
import {Controller, Get, Query} from '@nestjs/common'
import {ApiOkResponse, ApiOperation, ApiTags} from '@nestjs/swagger'
import {JusoService} from './juso.service'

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
  search(@Query() request: JusoSearchRequestDto): Promise<JusoSearchResultDto> {
    return this.juso.search(request)
  }
}
