import type {
  LawDetail,
  LawSummary,
  LawSyncResult,
  LegalDocument,
  LegalSearchResult,
} from '@archi/types'
import {Controller, Get, Post, Query} from '@nestjs/common'
import {ApiOkResponse, ApiOperation, ApiTags} from '@nestjs/swagger'
import {LawSearchRequestDto} from '@/law/dto/law-search-request.dto'
import {LawDetailDto} from '@/law/dto/law-detail.dto'
import {LegalDocumentDto} from '@/common/dto/legal-document.dto'
import {LawDocumentRequestDto} from '@/law/dto/law-document-request.dto'
import {LawSearchResultDto} from '@/law/dto/law-search-result.dto'
import {LawSyncResultDto} from '@/law/dto/law-sync-result.dto'
import {toLawSummary} from '@/law/utils/law'
import {LawService} from './law.service'

@ApiTags('법령')
@Controller('laws')
export class LawController {
  constructor(private readonly lawService: LawService) {}

  @Get()
  @ApiOperation({
    summary: '현행법령(시행일) 목록 조회',
    description:
      '법제처 현행법령(시행일) 목록을 법령명이나 본문(searchScope)에서 검색어로 조회한다. 법령 시점(statuses)을 주지 않으면 시행예정·현행 버전을 조회하며, 같은 법령도 버전(법령일련번호·시행일자)마다 한 건씩 나온다. 본문은 GET /laws/document로 조회한다.',
  })
  @ApiOkResponse({type: LawSearchResultDto})
  async getLawList(
    @Query() dto: LawSearchRequestDto,
  ): Promise<LegalSearchResult<LawSummary>> {
    const {totalCount, items} = await this.lawService.search(dto)
    return {totalCount, items: items.map(toLawSummary)}
  }

  @Get('document')
  @ApiOperation({
    summary: '화면용 법령 본문 조회',
    description:
      '법령 본문을 조문·별표·부칙으로 정리해 돌려준다. 법령 목록(GET /laws)의 법령일련번호와 시행일자를 그대로 넣는다.',
  })
  @ApiOkResponse({type: LegalDocumentDto})
  getLawDocument(@Query() dto: LawDocumentRequestDto): Promise<LegalDocument> {
    const {lawSerialNo, effectiveDate} = dto
    return this.lawService.getDocument(lawSerialNo, effectiveDate)
  }

  @Get('detail')
  @ApiOperation({
    summary: '현행법령(시행일) 본문 조회',
    description:
      '법령일련번호와 시행일자(lawSerialNo + effectiveDate), 또는 법령ID(lawId) 중 하나는 반드시 입력해야 한다. 시행일자는 기준일이 아니라 그 버전의 시행일자와 정확히 같아야 한다. lawId만 주면 현행 버전을 조회한다. 조 번호를 주면 그 조만, 주지 않으면 법령 전체를 조회한다.',
  })
  getLawDetail(@Query() dto: LawDetailDto): Promise<LawDetail> {
    return this.lawService.getDetail(dto)
  }

  @Post('sync')
  @ApiOperation({
    summary: '조회 대상 법령 저장',
    description:
      '조회 대상 법령(국토계획법·건축법·토지이용규제 기본법과 각 시행령·시행규칙)을 법제처에서 시행예정·현행으로 조회해 laws에 저장한다. 법령명이 정확히 일치하는 항목만 저장하고, 같은 법령일련번호·시행일자가 있으면 갱신한다.',
  })
  @ApiOkResponse({type: LawSyncResultDto, isArray: true})
  syncLaws(): Promise<LawSyncResult[]> {
    return this.lawService.syncLaws()
  }
}
