import type {
  AdministrativeRuleSummary,
  LawDetail,
  LegalSearchResult,
} from '@archi/types'
import {AdministrativeRuleDetailDto} from '@/law-open-api/dto/administrative-rule-detail.dto'
import {AdministrativeRuleSearchRequestDto} from '@/law-open-api/dto/administrative-rule-search-request.dto'
import {AdministrativeRuleSearchResultDto} from '@/law-open-api/dto/administrative-rule-search-result.dto'
import {toAdministrativeRuleSummary} from '@/law-open-api/utils/administrative-rule'
import {Controller, Get, Query} from '@nestjs/common'
import {ApiOkResponse, ApiOperation, ApiTags} from '@nestjs/swagger'
import {AdministrativeRuleApiClient} from './administrative-rule-api.client'

@ApiTags('행정규칙')
@Controller('administrative-rules')
export class AdministrativeRuleApiController {
  constructor(
    private readonly administrativeRuleApiClient: AdministrativeRuleApiClient,
  ) {}

  @Get()
  @ApiOperation({
    summary: '행정규칙 목록 조회',
    description:
      '법제처 행정규칙(훈령·예규·고시 등) 목록을 행정규칙명이나 본문(searchScope)에서 검색어로 조회한다. 본문은 GET /administrative-rules/detail로 조회한다.',
  })
  @ApiOkResponse({type: AdministrativeRuleSearchResultDto})
  async getAdministrativeRuleList(
    @Query() dto: AdministrativeRuleSearchRequestDto,
  ): Promise<LegalSearchResult<AdministrativeRuleSummary>> {
    const {totalCount, items} =
      await this.administrativeRuleApiClient.search(dto)
    return {totalCount, items: items.map(toAdministrativeRuleSummary)}
  }

  @Get('detail')
  @ApiOperation({
    summary: '행정규칙 본문 조회',
    description:
      '행정규칙일련번호(administrativeRuleSerialNo)나 행정규칙ID(administrativeRuleId) 중 하나는 반드시 입력해야 한다. 법제처 응답의 AdmRulService 안쪽(행정규칙기본정보, 조문내용, 부칙, 별표, 첨부파일 등)을 그대로 돌려준다. 한 건뿐인 목록은 배열이 아닌 값으로 온다.',
  })
  getAdministrativeRuleDetail(
    @Query() dto: AdministrativeRuleDetailDto,
  ): Promise<LawDetail> {
    return this.administrativeRuleApiClient.getDetail(dto)
  }
}
