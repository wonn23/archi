import type {
  LawDetail,
  LawSummary,
  LegalDocumentContent,
  LegalSearchResult,
} from '@archi/types'
import {Controller, Get, Query, StreamableFile} from '@nestjs/common'
import {
  ApiOkResponse,
  ApiOperation,
  ApiProduces,
  ApiTags,
} from '@nestjs/swagger'
import {isString} from 'lodash'
import {DelegatedLawRequestDto} from '@/legal/law-open-api/dto/delegated-law-request.dto'
import {LinkedLawRequestDto} from '@/legal/law-open-api/dto/linked-law-request.dto'
import {OrdinanceLinkRequestDto} from '@/legal/law-open-api/dto/ordinance-link-request.dto'
import {LawSearchRequestDto} from '@/legal/law-open-api/dto/law-search-request.dto'
import {LawDetailDto} from '@/legal/law-open-api/dto/law-detail.dto'
import {LegalDocumentDto} from '@/common/dto/legal-document.dto'
import {LawDocumentRequestDto} from '@/legal/law-open-api/dto/law-document-request.dto'
import {LawSearchResultDto} from '@/legal/law-open-api/dto/law-search-result.dto'
import {toLawSummary} from '@/legal/law-open-api/utils/law'
import {LawService} from './law.service'

// XML 원본은 문자열이라 그대로 돌려주면 text/plain이 된다
const toRawBody = (raw: unknown): unknown =>
  isString(raw)
    ? new StreamableFile(Buffer.from(raw), {type: 'text/xml;charset=utf-8'})
    : raw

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
  getLawDocument(
    @Query() dto: LawDocumentRequestDto,
  ): Promise<LegalDocumentContent> {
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

  @Get('delegated/raw')
  @ApiOperation({
    summary: '위임법령 조회(법제처 원본)',
    description:
      '법 조문이 맡긴 시행령·시행규칙·행정규칙·자치법규를 법제처 응답 그대로 돌려준다(lawService.do?target=lsDelegated). 인증키만 뺀다. 조 번호로 좁힐 수 없어 법령 전체가 오므로, 건축법은 약 2.4MB이고 5초 안팎이 걸린다. 없는 법령이면 법제처가 빈 본문을 보내므로 404로 응답한다.',
  })
  @ApiProduces('application/json', 'text/xml')
  @ApiOkResponse({description: '법제처 원본 응답. 최상위 이름은 lsDelegated'})
  async getDelegatedLawRaw(
    @Query() dto: DelegatedLawRequestDto,
  ): Promise<unknown> {
    return toRawBody(await this.lawService.getDelegatedRaw(dto))
  }

  @Get('linked/raw')
  @ApiOperation({
    summary: '법령 자치법규 연계 목록 조회(법제처 원본)',
    description:
      '자치법규와 연계된 법령의 목록을 법제처 응답 그대로 돌려준다(lawSearch.do?target=lnkLs). 인증키만 뺀다. 조례 정보는 없다. 여기서 얻은 법령ID를 GET /laws/ordinance-links/raw에 넣으면 연결된 조례 조문이 나온다.',
  })
  @ApiProduces('application/json', 'text/xml')
  @ApiOkResponse({description: '법제처 원본 응답. 최상위 이름은 LawSearch'})
  async getLinkedLawsRaw(@Query() dto: LinkedLawRequestDto): Promise<unknown> {
    return toRawBody(await this.lawService.getLinkedLawsRaw(dto))
  }

  @Get('ordinance-links/raw')
  @ApiOperation({
    summary: '연계 법령별 조례 조문 목록 조회(법제처 원본)',
    description:
      '법 조문에 연결된 전국 조례의 조문 목록을 법제처 응답 그대로 돌려준다(lawSearch.do?target=lnkLsOrdJo). 인증키만 뺀다. 결과가 한 건이면 law가 배열이 아닌 객체로 오고, 0건이면 law가 없다.',
  })
  @ApiProduces('application/json', 'text/xml')
  @ApiOkResponse({
    description: '법제처 원본 응답. 최상위 이름은 lnkOrdJoSearch',
  })
  async getOrdinanceLinksRaw(
    @Query() dto: OrdinanceLinkRequestDto,
  ): Promise<unknown> {
    return toRawBody(await this.lawService.getOrdinanceLinksRaw(dto))
  }
}
