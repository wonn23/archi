import {seoulToday} from '@/common/utils/seoul-today'
import type {LegalChangeDetail, LegalChanges} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {uniq} from 'lodash'
import {ChangeQueryService} from './change-query.service'
import {ChangeStateService} from './change-state.service'

/** 관리자 '법령 개정' 화면에 보일 개정 목록과 마지막 확인 결과 */
@Injectable()
export class LegalChangesService {
  constructor(
    private readonly queryService: ChangeQueryService,
    private readonly stateService: ChangeStateService,
  ) {}

  async getChanges(): Promise<LegalChanges> {
    const state = await this.stateService.read()
    const changes = await this.queryService.findChanges(seoulToday())
    return {
      lastCheck: state?.lastCheck ?? null,
      lastFinishedAt: state?.lastFinishedAt ?? null,
      slackFailure: state?.slackFailure ?? null,
      reviewRuleCount: uniq(
        changes.flatMap(({rules}) => rules.map(({ruleSetId}) => ruleSetId)),
      ).length,
      changes,
    }
  }

  getDetail(id: string): Promise<LegalChangeDetail> {
    return this.queryService.findDetail(id, seoulToday())
  }
}
