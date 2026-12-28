import {
  VworldConfigError,
  VworldConnectionError,
} from '@/common/errors/vworld.error'
import {failureKind} from '@/common/http/fetch-json'
import {Injectable} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import type {
  LandCharacteristic,
  LandCharacteristicsQuery,
  LandRegister,
  LandRegistersQuery,
  LandUsePlan,
  LandUsePlansQuery,
  Parcel,
  ParcelQuery,
  ParcelZonings,
  ZoningLayer,
} from '@archi/types'
import {NotFound} from 'fejl'
import {attempt, flatten, isError, keys} from 'lodash'
import {
  landCharacteristicsUrl,
  latestLandCharacteristic,
  parseLandCharacteristics,
} from './utils/land-characteristics'
import {
  landRegistersUrl,
  latestLandRegister,
  parseLandRegisters,
} from './utils/land-registers'
import {landUsePlansUrl, parseLandUsePlans} from './utils/land-use-plans'
import {
  SIDO_LAYER,
  SIGUNGU_LAYER,
  ZONING_LAYERS,
} from '@/vworld/constants/vworld-url'
import {parcelUrl, parseParcel} from './utils/continuous-cadastral-map'
import {bboxOf} from './utils/geometry'
import {findRegionCode, parseRegions, regionLayerUrl} from './utils/region-code'
import {parseZoningAreas, zoningLayerUrl} from './utils/zoning-layer'

// 응답 본문까지 이 시간 안에 받지 못하면 연결 실패로 본다. fetchJson과 같은 10초다.
const TIMEOUT_MS = 10_000

@Injectable()
export class VworldService {
  constructor(private readonly config: ConfigService) {}

  /** 토지특성속성조회: 필지의 면적·지목·용도지역·지형·공시지가 중 가장 최근 기록. */
  async getLandCharacteristics(
    query: LandCharacteristicsQuery,
  ): Promise<LandCharacteristic> {
    const url = landCharacteristicsUrl(query, this.key(), this.domain())
    const body = await this.fetchJson(url)
    const latest = latestLandCharacteristic(parseLandCharacteristics(body))
    NotFound.assert(latest, '토지특성 정보를 찾을 수 없습니다')
    return latest
  }

  /** 토지이용계획속성조회(getLandUseAttr): 필지에 걸린 용도지역·지구·구역 등 토지이용계획. 없으면 빈 배열. */
  async getLandUsePlans(query: LandUsePlansQuery): Promise<LandUsePlan[]> {
    const url = landUsePlansUrl(query, this.key(), this.domain())
    return parseLandUsePlans(await this.fetchJson(url))
  }

  /** 토지임야목록조회(ladfrlList): 필지의 토지(임야)대장 기록. 면적·지목·소유구분·축척. */
  async getLandRegister(query: LandRegistersQuery): Promise<LandRegister> {
    const url = landRegistersUrl(query, this.key(), this.domain())
    const body = await this.fetchJson(url)
    const latest = latestLandRegister(parseLandRegisters(body))
    NotFound.assert(latest, '토지임야 정보를 찾을 수 없습니다')
    return latest
  }

  /** 연속지적도: PNU로 필지 경계와 지번·주소·지가를 찾는다. */
  async getParcel(query: ParcelQuery): Promise<Parcel> {
    const url = parcelUrl(query, this.key(), this.domain())
    const parcel = parseParcel(await this.fetchJson(url))
    NotFound.assert(parcel, '필지 경계를 찾을 수 없습니다')
    return parcel
  }

  /** 필지와, 필지 경계 상자에 걸친 도시·관리·농림·자연환경보전지역 구역. 복수용도지역 면적 비율 계산의 입력. */
  async getParcelZonings(query: ParcelQuery): Promise<ParcelZonings> {
    const parcel = await this.getParcel(query)
    const bbox = bboxOf(parcel.geometry)
    const key = this.key()
    const domain = this.domain()
    const layers = keys(ZONING_LAYERS) as ZoningLayer[]
    const areas = await Promise.all(
      layers.map(async (layer) =>
        parseZoningAreas(
          layer,
          await this.fetchJson(zoningLayerUrl(layer, bbox, key, domain)),
        ),
      ),
    )
    return {parcel, zonings: flatten(areas)}
  }

  /** 지자체 이름(경상북도 김천시)으로 그 지역 PNU의 공통 앞자리(47150)를 찾는다. */
  async getRegionCode(organization: string): Promise<string> {
    const [sidos, sigungus] = await Promise.all(
      ([SIDO_LAYER, SIGUNGU_LAYER] as const).map(async (layer) =>
        parseRegions(
          await this.fetchJson(
            regionLayerUrl(layer, this.key(), this.domain()),
          ),
        ),
      ),
    )
    const code = findRegionCode(organization, sidos!, sigungus!)
    NotFound.assert(code, `지역코드를 찾을 수 없습니다: ${organization}`)
    return code
  }

  /** 응답 본문을 JSON으로 읽는다. JSON이 아니면 null을 돌려 파서가 VworldResponseError로 던지게 한다. */
  private async fetchJson(url: string): Promise<unknown> {
    // 원본 예외에는 키가 든 URL이 담길 수 있어 실패 분류만 남긴다. 제한 시간은 본문을 읽는 동안에도 적용된다.
    const response = await fetch(url, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    }).catch((error) => {
      throw new VworldConnectionError(undefined, failureKind(error))
    })
    VworldConnectionError.assert(response.ok, undefined, {
      status: response.status,
    })
    const text = await response.text().catch((error) => {
      throw new VworldConnectionError(undefined, {
        status: response.status,
        ...failureKind(error),
      })
    })
    const parsed = attempt(JSON.parse, text)
    return isError(parsed) ? null : parsed
  }

  private key(): string {
    const key = this.config.get<string>('VWORLD_KR_KEY')
    VworldConfigError.assert(key)
    return key
  }

  /** 키 발급 때 등록한 서비스 URL. 키가 도메인에 묶여 있으면 필요하다. */
  private domain(): string {
    const domain = this.config.get<string>('VWORLD_KR_DOMAIN')
    VworldConfigError.assert(
      domain,
      'VWORLD_KR_DOMAIN 환경변수가 설정되지 않았습니다',
    )
    return domain
  }
}
