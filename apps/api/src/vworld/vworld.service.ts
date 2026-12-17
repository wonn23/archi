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
} from '@archi/types'
import {NotFound} from 'fejl'
import {attempt, isError} from 'lodash'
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
  private domain(): string | undefined {
    const domain = this.config.get<string>('VWORLD_KR_DOMAIN')
    VworldConfigError.assert(
      domain,
      'VWORLD_KR_DOMAIN 환경변수가 설정되지 않았습니다',
    )
    return domain
  }
}
