import type {
  InterpretationDocument,
  InterpretationSummary,
  LegalSearchResult,
} from '@archi/types'
import {InterpretationDocumentRequestDto} from '@/legal/law-open-api/dto/interpretation-document-request.dto'
import {
  InterpretationDocumentDto,
  InterpretationSearchResultDto,
} from '@/legal/law-open-api/dto/interpretation-result.dto'
import {InterpretationSearchRequestDto} from '@/legal/law-open-api/dto/interpretation-search-request.dto'
import {Controller, Get, Query} from '@nestjs/common'
import {ApiOkResponse, ApiOperation, ApiTags} from '@nestjs/swagger'
import {InterpretationService} from './interpretation.service'

@ApiTags('법령해석례')
@Controller('interpretations')
export class InterpretationController {
  constructor(private readonly interpretation: InterpretationService) {}

  @Get()
  @ApiOperation({
    summary: '법령해석례 목록 조회',
    description:
      '법제처 법령해석례를 안건명이나 본문(searchScope)에서 검색어로 조회한다. 최근 회신부터 나온다. 본문은 GET /interpretations/document로 조회한다.',
  })
  @ApiOkResponse({type: InterpretationSearchResultDto})
  getInterpretationList(
    @Query() dto: InterpretationSearchRequestDto,
  ): Promise<LegalSearchResult<InterpretationSummary>> {
    return this.interpretation.search(dto)
  }

  @Get('document')
  @ApiOperation({
    summary: '법령해석례 본문 조회',
    description: '법령해석례의 질의요지·회답·이유를 돌려준다.',
  })
  @ApiOkResponse({type: InterpretationDocumentDto})
  getInterpretationDocument(
    @Query() dto: InterpretationDocumentRequestDto,
  ): Promise<InterpretationDocument> {
    const {interpretationId} = dto
    return this.interpretation.getDocument(interpretationId)
  }
}
