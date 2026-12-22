import {EumConfigError, EumConnectionError} from '@/common/errors/eum.error'
import {fetchJson} from '@/common/http/fetch-json'
import type {
  EumDevPermit,
  EumDevPermitsQuery,
  EumLandUseName,
  EumLandUseNamesQuery,
  EumLaw,
  EumLawsQuery,
  EumList,
  EumNotice,
  EumNoticesQuery,
  EumRegulation,
  EumRegulationsQuery,
  EumZone,
  EumZonesQuery,
} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import {devPermitsParams, parseDevPermits} from './utils/dev-permits'
import {eumUrl, toEumDocument, type EumOperation} from './utils/eum'
import {landUseNamesParams, parseLandUseNames} from './utils/land-use-names'
import {lawsParams, parseLaws} from './utils/laws'
import {noticesParams, parseNotices} from './utils/notices'
import {parseRegulations, regulationsParams} from './utils/regulations'
import {parseZones, zonesParams} from './utils/zones'

/** 토지이음 연계 API. 응답은 XML이든 JSON이든 같은 JSON 형태(EumList)로 돌려준다. */
@Injectable()
export class EumService {
  constructor(private readonly config: ConfigService) {}

  /** 지역·지구 코드 조회(searchZone). */
  async getZones(query: EumZonesQuery): Promise<EumList<EumZone>> {
    return this.call('ZONES', zonesParams(query)).then(parseZones)
  }

  /** 토지이용규제 법령정보(luLawInfo). */
  async getLaws(query: EumLawsQuery): Promise<EumList<EumLaw>> {
    return this.call('LAWS', lawsParams(query)).then(parseLaws)
  }

  /** 토지이용행위명 조회(searchLunCd). */
  async getLandUseNames(
    query: EumLandUseNamesQuery,
  ): Promise<EumList<EumLandUseName>> {
    return this.call('LAND_USE_NAMES', landUseNamesParams(query)).then(
      parseLandUseNames,
    )
  }

  /** 토지이용규제 행위제한정보(arLandUseInfo). */
  async getRegulations(
    query: EumRegulationsQuery,
  ): Promise<EumList<EumRegulation>> {
    return this.call('REGULATIONS', regulationsParams(query)).then(
      parseRegulations,
    )
  }

  /** 고시정보(arMapList). */
  async getNotices(query: EumNoticesQuery): Promise<EumList<EumNotice>> {
    return this.call('NOTICES', noticesParams(query)).then(parseNotices)
  }

  /** 개발 인허가 목록 조회(isDevList). */
  async getDevPermits(
    query: EumDevPermitsQuery,
  ): Promise<EumList<EumDevPermit>> {
    return this.call('DEV_PERMITS', devPermitsParams(query)).then(
      parseDevPermits,
    )
  }

  /** 연계 ID·key를 붙여 호출하고 응답을 JSON 객체로 맞춘다. */
  private async call(
    operation: EumOperation,
    params: Record<string, string | undefined>,
  ): Promise<unknown> {
    const id = this.config.get<string>('EUM_GO_KR_ID')
    const key = this.config.get<string>('EUM_GO_KR_KEY')
    EumConfigError.assert(id, undefined, {env: 'EUM_GO_KR_ID'})
    EumConfigError.assert(key, undefined, {env: 'EUM_GO_KR_KEY'})

    const raw = await fetchJson(
      eumUrl(operation, params, {id, key}),
      EumConnectionError,
    )
    console.log('raw:', raw)
    return toEumDocument(raw)
  }
}
