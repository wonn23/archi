import type {
  LegalDocumentContent,
  LegalSearchResult,
  OrdinanceSummary,
} from '@archi/types'
import {LegalDocumentDto} from '@/common/dto/legal-document.dto'
import {OrdinanceDocumentRequestDto} from '@/law-open-api/dto/ordinance-document-request.dto'
import {OrdinanceSearchResultDto} from '@/law-open-api/dto/ordinance-search-result.dto'
import {OrdinanceSearchRequestDto} from '@/law-open-api/dto/ordinance-search-request.dto'
import {Controller, Get, Query} from '@nestjs/common'
import {ApiOkResponse, ApiOperation, ApiTags} from '@nestjs/swagger'
import {toOrdinanceSummary} from '@/law-open-api/utils/ordinance'
import {OrdinanceApiClient} from './ordinance-api.client'
import {OrdinanceDetailDto} from '@/law-open-api/dto/ordinance-detail.dto'

@ApiTags('자치법규')
@Controller('ordinances')
export class OrdinanceApiController {
  constructor(private readonly ordinanceApiClient: OrdinanceApiClient) {}

  @Get()
  @ApiOperation({
    summary: '자치 법규 목록 조회',
    description:
      '법제처 자치법규 목록을 자치법규명이나 본문(searchScope)에서 검색어로 조회한다. 본문은 GET /ordinances/document로 조회한다.',
  })
  @ApiOkResponse({type: OrdinanceSearchResultDto})
  async getOrdinanceList(
    @Query() dto: OrdinanceSearchRequestDto,
  ): Promise<LegalSearchResult<OrdinanceSummary>> {
    const {totalCount, items} = await this.ordinanceApiClient.search(dto)
    return {totalCount, items: items.map(toOrdinanceSummary)}
  }

  @Get('document')
  @ApiOperation({
    summary: '화면용 자치법규 본문 조회',
    description:
      '자치법규 본문을 조문·별표·부칙으로 정리해 돌려준다. 자치법규 목록(GET /ordinances)의 자치법규일련번호를 그대로 넣는다.',
  })
  @ApiOkResponse({type: LegalDocumentDto})
  getOrdinanceDocument(
    @Query() dto: OrdinanceDocumentRequestDto,
  ): Promise<LegalDocumentContent> {
    const {ordinanceSerialNo} = dto
    return this.ordinanceApiClient.getDocument(ordinanceSerialNo)
  }

  @Get('detail')
  @ApiOperation({
    summary: '자치법규 본문 조회',
  })
  getOrdinanceDetail(@Query() dto: OrdinanceDetailDto) {
    return this.ordinanceApiClient.getDetail(dto)
  }
}
