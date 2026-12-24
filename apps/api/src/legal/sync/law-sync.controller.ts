import type {LawSyncResult} from '@archi/types'
import {LawSyncResultDto} from '@/legal/sync/dto/law-sync-result.dto'
import {Controller, Post} from '@nestjs/common'
import {ApiOkResponse, ApiOperation, ApiTags} from '@nestjs/swagger'
import {LegalSyncService} from './legal-sync.service'

@ApiTags('법령')
@Controller('laws')
export class LawSyncController {
  constructor(private readonly syncService: LegalSyncService) {}

  @Post('sync')
  @ApiOperation({
    summary: '조회 대상 법령 저장',
    description:
      '조회 대상 법령(국토계획법·건축법·토지이용규제 기본법과 각 시행령·시행규칙)을 법제처에서 시행예정·현행으로 조회해 legal_document에 저장한다. 법령명이 정확히 일치하는 항목만 저장하고, 같은 법령일련번호·시행일자가 있으면 갱신한다.',
  })
  @ApiOkResponse({type: LawSyncResultDto, isArray: true})
  syncLaws(): Promise<LawSyncResult[]> {
    return this.syncService.syncLaws()
  }
}
