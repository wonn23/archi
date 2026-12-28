import {LawResponseError} from '@/common/errors/law.error'
import {toDate} from '@/common/utils/open-law-response'
import {seoulToday} from '@/common/utils/seoul-today'
import {AdministrativeRuleApiClient} from '@/law-open-api/administrative-rule-api.client'
import type {AdministrativeRuleSearchItem} from '@/law-open-api/utils/administrative-rule'
import type {LawVersion} from '@/law/entities/law-version.entity'
import {toAdministrativeRuleProvisions} from '@/law/utils/administrative-rule-provisions'
import {
  type HistoryItem,
  pickHistory,
  selectVersions,
  toVersionItem,
} from '@/law/utils/law-versions'
import {Injectable} from '@nestjs/common'
import {
  type CollectResult,
  LawStoreService,
  type VersionContent,
} from './law-store.service'

const toHistoryItem = (item: AdministrativeRuleSearchItem): HistoryItem => ({
  officialId: item.행정규칙ID,
  organization: item.소관부처명,
  serialNo: item.행정규칙일련번호,
  name: item.행정규칙명,
  promulgationNo: item.발령번호,
  promulgatedDate: toDate(item.발령일자),
  effectiveDate: toDate(item.시행일자),
  revisionType: item.제개정구분명,
})

/** 행정규칙(고시·훈령·예규)을 법제처에서 받아 저장한다. */
@Injectable()
export class AdministrativeRuleCollectorService {
  constructor(
    private readonly ruleApiClient: AdministrativeRuleApiClient,
    private readonly store: LawStoreService,
  ) {}

  /**
   * 이름이 정확히 같은 행정규칙의 시행 중·시행 예정 버전을 저장한다.
   * 다른 부처에 이름이 같은 행정규칙이 있으면 행정규칙ID를 함께 줘야 한다.
   */
  async collect(name: string, ruleId?: string): Promise<CollectResult> {
    const key = ruleId ? {officialId: ruleId} : {name}
    return this.store.track({kind: '행정규칙', ...key}, async () => {
      const items = await this.ruleApiClient.searchAll(name, '전체버전')
      const history = pickHistory(items.map(toHistoryItem), name, ruleId)
      const {officialId} = history[0]!
      const versions = selectVersions(history, seoulToday()).map(toVersionItem)
      return this.store.save(
        {kind: '행정규칙', officialId, name, history, versions},
        (version) => this.fetchContent(officialId, version),
      )
    })
  }

  private async fetchContent(
    officialId: string,
    version: LawVersion,
  ): Promise<VersionContent> {
    const {serialNo} = version
    const {body, rawResponse} = await this.ruleApiClient.getContent(serialNo)
    const {행정규칙ID, 행정규칙일련번호} = body.기본정보
    LawResponseError.assert(
      행정규칙ID === officialId && 행정규칙일련번호 === serialNo,
      '요청한 버전과 다른 본문이 왔습니다',
    )
    return {rawResponse, drafts: toAdministrativeRuleProvisions(body)}
  }
}
