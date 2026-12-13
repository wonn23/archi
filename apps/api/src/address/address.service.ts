import {JusoError} from '@/common/errors/address.error'
import {Injectable} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import type {AddressSearchResult} from '@archi/types'
import {JUSO_URL, type JusoResults, parse} from './juso'
import {popupOpenPage} from './juso-popup'

@Injectable()
export class AddressService {
  constructor(private readonly config: ConfigService) {}

  /** 팝업 API 승인키로 juso.go.kr 팝업을 여는 페이지. 키는 web 번들에 넣지 않고 여기서만 쓴다. */
  popupPage(returnPath: string): string {
    const key = this.config.get<string>('JUSO_GO_KR_POPUP_KEY')
    JusoError.assert(key, 'JUSO_GO_KR_POPUP_KEY가 설정되지 않았습니다.')
    return popupOpenPage(key, returnPath)
  }

  async search(
    keyword: string,
    page: number,
    size: number,
  ): Promise<AddressSearchResult> {
    const key = this.config.get<string>('JUSO_GO_KR_ROAD_SEARCH_KEY')
    JusoError.assert(key, 'JUSO_GO_KR_ROAD_SEARCH_KEY가 설정되지 않았습니다.')
    const url = new URL(JUSO_URL)
    url.search = new URLSearchParams({
      confmKey: key,
      currentPage: String(page),
      countPerPage: String(size),
      keyword,
      resultType: 'json',
    }).toString()

    // 원본 예외에는 키가 든 URL이 담길 수 있어 기본 메시지의 JusoError로 바꾼다.
    const fail = () => {
      throw new JusoError()
    }
    const response = await fetch(url, {
      signal: AbortSignal.timeout(10_000),
    }).catch(fail)
    JusoError.assert(response.ok)
    const body = (await response.json().catch(fail)) as {
      results?: JusoResults
    } | null
    const results = body?.results
    JusoError.assert(results)
    JusoError.assert(results.common)
    return parse(results)
  }
}
