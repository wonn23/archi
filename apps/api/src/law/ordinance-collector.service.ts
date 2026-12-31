import {LawResponseError} from '@/common/errors/law.error'
import {seoulToday} from '@/common/utils/seoul-today'
import type {OrdinanceVersionScope} from '@/law-open-api/dto/ordinance-search-request.dto'
import {OrdinanceApiClient} from '@/law-open-api/ordinance-api.client'
import {
  type OrdinanceSearchItem,
  toOrdinanceVersion,
} from '@/law-open-api/utils/ordinance'
import type {LawVersion} from '@/law/entities/law-version.entity'
import type {Law} from '@/law/entities/law.entity'
import {
  findAbolition,
  type HistoryItem,
  nameInForce,
  pickHistory,
  selectVersions,
  toVersionItem,
  versionKey,
} from '@/law/utils/law-versions'
import {withoutPassedVersions} from '@/law/utils/passed-versions'
import {
  findMergedAnnexes,
  toOrdinanceProvisions,
} from '@/law/utils/ordinance-provisions'
import {VworldService} from '@/vworld/vworld.service'
import {Injectable, Logger} from '@nestjs/common'
import {uniqBy} from 'lodash'
import {
  type CollectResult,
  LawStoreService,
  type VersionContent,
} from './law-store.service'

const toHistoryItem = (item: OrdinanceSearchItem): HistoryItem => {
  const version = toOrdinanceVersion(item)
  return {
    officialId: version.sourceId,
    organization: version.localGovernment,
    serialNo: version.serialNo,
    name: version.name,
    promulgationNo: version.promulgationNo,
    promulgatedDate: version.promulgationDate,
    effectiveDate: version.effectiveDate,
    revisionType: version.revisionType,
  }
}

/** 자치법규(조례·규칙)를 법제처에서 받아 저장한다. */
@Injectable()
export class OrdinanceCollectorService {
  private readonly logger = new Logger(OrdinanceCollectorService.name)

  constructor(
    private readonly ordinanceApiClient: OrdinanceApiClient,
    private readonly vworldService: VworldService,
    private readonly store: LawStoreService,
  ) {}

  /**
   * 이름이 정확히 같은 자치법규의 시행 중·시행 예정 버전을 저장한다.
   * 고성군처럼 이름이 같은 조례가 여럿이면 자치법규ID를 함께 줘야 한다.
   */
  async collect(name: string, ordinanceId?: string): Promise<CollectResult> {
    const key = ordinanceId ? {officialId: ordinanceId} : {name}
    return this.store.track({kind: '자치법규', ...key}, async () => {
      const items = await this.ordinanceApiClient.searchAll(
        {keyword: name},
        '전체버전',
      )
      const history = pickHistory(items.map(toHistoryItem), name, ordinanceId)
      const {officialId, organization} = history[0]!
      const latest = await this.findVersions(name, officialId, '최신공포본')
      const regionCode = await this.vworldService.getRegionCode(organization)
      return this.saveHistory({officialId, name, regionCode}, history, latest)
    })
  }

  /**
   * 이미 저장한 자치법규의 새 버전을 저장한다. 최신공포본이 그대로면 목록 한 번으로 끝낸다.
   * 자치법규는 번호로 목록을 찾을 수 없어, 최신공포본에 없으면 폐지됐는지와 이름이 바뀌었는지를 차례로 본다.
   */
  async update(law: Law): Promise<CollectResult> {
    const {id, officialId, name} = law
    return this.store.track({kind: '자치법규', officialId}, async () => {
      const latest = await this.findVersions(name, officialId, '최신공포본')
      const isUnchanged =
        latest.length > 0 && (await this.store.hasAllContents(id, latest))
      if (isUnchanged) {
        return {lawId: id, versionCount: latest.length, savedDates: []}
      }
      const history = await this.findVersions(name, officialId, '전체버전')
      const isRenamed = latest.length === 0 && !findAbolition(history)
      if (!isRenamed) return this.saveHistory(law, history, latest)
      const {자치법규기본정보: info} =
        await this.ordinanceApiClient.getLatestBody(officialId)
      const newName = info.자치법규명
      const renamed = await this.findVersions(newName, officialId, '전체버전')
      const all = uniqBy([...renamed, ...history], versionKey)
      return this.saveHistory(
        law,
        all,
        await this.findVersions(newName, officialId, '최신공포본'),
      )
    })
  }

  // 이름에 검색어가 든 것이 모두 오므로 자치법규ID로 고른다
  private async findVersions(
    name: string,
    officialId: string,
    versionScope: OrdinanceVersionScope,
  ): Promise<HistoryItem[]> {
    const items = await this.ordinanceApiClient.searchAll(
      {keyword: name},
      versionScope,
    )
    return items
      .map(toHistoryItem)
      .filter((item) => item.officialId === officialId)
  }

  private saveHistory(
    law: Pick<Law, 'officialId' | 'name' | 'regionCode'>,
    history: HistoryItem[],
    latest: HistoryItem[],
  ): Promise<CollectResult> {
    const {officialId, name, regionCode} = law
    const today = seoulToday()
    const versions = selectVersions(
      withoutPassedVersions({kind: '자치법규', officialId}, history, today),
      today,
      latest.map(({serialNo}) => serialNo),
    ).map(toVersionItem)
    return this.store.save(
      {
        kind: '자치법규',
        officialId,
        name: nameInForce(versions, today) ?? name,
        regionCode,
        history,
        versions,
      },
      (version) => this.fetchContent(officialId, version),
    )
  }

  private async fetchContent(
    officialId: string,
    version: LawVersion,
  ): Promise<VersionContent> {
    const {serialNo} = version
    const {body, rawResponse} =
      await this.ordinanceApiClient.getContent(serialNo)
    const {자치법규ID, 자치법규일련번호} = body.자치법규기본정보
    LawResponseError.assert(
      자치법규ID === officialId && 자치법규일련번호 === serialNo,
      '요청한 버전과 다른 본문이 왔습니다',
    )
    for (const {path, titles} of findMergedAnnexes(body)) {
      this.logger.warn(
        `${version.name}(${serialNo})의 별표 ${titles.length}개를 '${path}' 한 자리로 합칩니다. 번호를 잘못 읽었는지 확인하세요: ${titles.join(' / ')}`,
      )
    }
    return {rawResponse, drafts: toOrdinanceProvisions(body)}
  }
}
