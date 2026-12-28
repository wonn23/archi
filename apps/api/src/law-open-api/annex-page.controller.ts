import {AnnexPageRequestDto} from '@/law-open-api/dto/annex-page-request.dto'
import {
  Controller,
  Get,
  type HttpRedirectResponse,
  HttpStatus,
  Query,
  Redirect,
} from '@nestjs/common'
import {ApiOperation, ApiTags} from '@nestjs/swagger'
import {AnnexPageService} from './annex-page.service'

@ApiTags('자치법규')
@Controller('ordinance-annexes')
export class AnnexPageController {
  constructor(private readonly annexPage: AnnexPageService) {}

  @Get('page')
  @Redirect()
  @ApiOperation({
    summary: '자치법규 별표 본문 열기',
    description:
      '법제처의 별표 본문 화면으로 보낸다. 별표를 찾지 못하면 자치법규 본문 화면으로 보낸다.',
  })
  async getAnnexPage(
    @Query() dto: AnnexPageRequestDto,
  ): Promise<HttpRedirectResponse> {
    return {
      url: await this.annexPage.findUrl(dto),
      statusCode: HttpStatus.FOUND,
    }
  }
}
