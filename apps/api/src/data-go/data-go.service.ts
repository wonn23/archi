import {
  DataGoConfigError,
  DataGoConnectionError,
} from '@/common/errors/data-go.error'
import {failureKind} from '@/common/http/fetch-json'
import {Injectable} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import type {
  LandUseActivitiesQuery,
  LandUseActivity,
  LandUseLaw,
  LandUseLawsQuery,
  LandUseRegulation,
  LandUseRegulationsQuery,
} from '@archi/types'
import {chunk, uniq} from 'lodash'
import {assertNoGatewayError, decodeBody, parseXml} from './utils/data-go'
import {
  landUseActivitiesUrl,
  parseLandUseActivities,
} from './utils/land-use-activities'
import {landUseLawsUrl, parseLandUseLaws} from './utils/land-use-laws'
import {
  landUseRegulationsUrl,
  parseLandUseRegulations,
} from './utils/land-use-regulations'
import {sortLandUseLaws} from './utils/zoning-order'

// 행위제한정보 API는 지역지구코드를 한 번에 10개까지만 받는다. 넘기면 INVALID_REQUEST_PARAMETER_ERROR로 거절한다.
const REGULATIONS_UCODE_LIMIT = 10
// 지역지구의 근거 법령명만 필요할 때 넘기는 용도. 근거 법령명은 용도와 상관없이 같다.
const REF_LAW_LAND_USE_NM = '다세대주택'
// 응답 본문까지 이 시간 안에 받지 못하면 연결 실패로 본다. fetchJson과 같은 10초다.
const TIMEOUT_MS = 10_000

@Injectable()
export class DataGoService {
  constructor(private readonly config: ConfigService) {}

  /** 토지이용규제 법령정보(DTluLawInfo): 시군구의 지역지구별로 토지이용을 규제하는 법령·조례 조문. */
  async getLandUseLaws(query: LandUseLawsQuery): Promise<LandUseLaw[]> {
    const url = landUseLawsUrl(query, this.key())
    const [laws, regulations] = await Promise.all([
      this.fetchXml(url).then(parseLandUseLaws),
      this.getLandUseRegulations({...query, landUseNm: REF_LAW_LAND_USE_NM}),
    ])
    return sortLandUseLaws(laws, regulations)
  }

  /** 토지이용규제 행위제한정보(DTarLandUseInfo): 시군구의 지역지구별 토지이용행위 가능여부. */
  async getLandUseRegulations(
    query: LandUseRegulationsQuery,
  ): Promise<LandUseRegulation[]> {
    const key = this.key()
    // 조건·예외사항의 RNUM은 응답마다 따로 이어지므로, 응답별로 해석한 뒤 합친다. 하나라도 실패하면 빠진 규제가 없어 보이지 않도록 전체를 실패시킨다.
    const results = await Promise.all(
      chunk(uniq(query.ucodeList), REGULATIONS_UCODE_LIMIT).map(
        async (ucodeList) => {
          const url = landUseRegulationsUrl({...query, ucodeList}, key)
          return parseLandUseRegulations(await this.fetchXml(url))
        },
      ),
    )
    return results.flat()
  }

  /** 토지이용행위 조회(DTsearchLunCd): 행위제한정보 조회에 넘길 토지이용행위명 검색. */
  async getLandUseActivities(
    query: LandUseActivitiesQuery,
  ): Promise<LandUseActivity[]> {
    const url = landUseActivitiesUrl(query, this.key())
    return parseLandUseActivities(await this.fetchXml(url))
  }

  /** 응답 본문을 charset에 맞게 디코딩해 XML로 읽는다. */
  private async fetchXml(url: string): Promise<unknown> {
    // 원본 예외에는 키가 든 URL이 담길 수 있어 실패 분류만 남긴다. 제한 시간은 본문을 읽는 동안에도 적용된다.
    const response = await fetch(url, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    }).catch((error) => {
      throw new DataGoConnectionError(undefined, failureKind(error))
    })
    const bytes = await response.arrayBuffer().catch((error) => {
      throw new DataGoConnectionError(undefined, {
        status: response.status,
        ...failureKind(error),
      })
    })
    const text = decodeBody(bytes, response.headers.get('content-type'))
    const doc = parseXml(text)
    // 인증키 오류는 HTTP 403과 함께 본문에 사유가 온다. 그 사유를 먼저 보여 주고, 나머지 HTTP 오류는 상태만 로그에 남긴다.
    assertNoGatewayError(doc)
    DataGoConnectionError.assert(response.ok, undefined, {
      status: response.status,
    })
    return doc
  }

  private key(): string {
    const key = this.config.get<string>('DATA_GO_KR_KEY')
    DataGoConfigError.assert(key)
    return key
  }
}
