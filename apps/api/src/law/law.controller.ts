import type {LawDetail, LawSyncResult} from '@archi/types'
import {Controller, Get, Post, Query} from '@nestjs/common'
import {ApiOkResponse, ApiOperation, ApiTags} from '@nestjs/swagger'
import {LawSearchRequestDto} from '@/law/dto/law-search-request.dto'
import {EffectiveLawDetailDto} from '@/law/dto/effective-law-detail.dto'
import {LawSyncResultDto} from '@/law/dto/law-sync-result.dto'
import {type LawSearchItem} from '@/law/utils/law'
import {LawService} from './law.service'

@ApiTags('법규')
@Controller('laws')
export class LawController {
  constructor(private readonly lawService: LawService) {}

  @Get()
  @ApiOperation({
    summary: '현행법령(시행일) 목록 조회',
    description: '법령을 조회한다.',
  })
  async getLawList(
    @Query() dto: LawSearchRequestDto,
  ): Promise<LawSearchItem[]> {
    const {items} = await this.lawService.search({
      keyword: dto.keyword,
      page: dto.currentPage,
      pageSize: dto.pageSize,
      statuses: dto.statuses,
    })
    return items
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

  @Get('detail')
  @ApiOperation({
    summary: '현행법령(시행일) 본문 조회',
    description:
      '법령일련번호(MST)와 시행일자로 해당 버전의 법령 본문을 조회한다. 조 번호를 주면 그 조만, 주지 않으면 법령 전체를 조회한다.',
  })
  getLawDetail(@Query() dto: EffectiveLawDetailDto): Promise<LawDetail> {
    return this.lawService.getDetail(dto)
  }
}
