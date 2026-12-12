import {Injectable} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import type {AddressSearchResult} from '@archi/types'
import {JUSO_URL, JusoError, type JusoResults, parse} from './juso'

@Injectable()
export class JusoService {
  constructor(private readonly config: ConfigService) {}

  async search(keyword: string, page: number, size: number): Promise<AddressSearchResult> {
    const key = this.config.get<string>('JUSO_GO_KR_KEY')
    if (!key) throw new JusoError('JUSO_GO_KR_KEY가 설정되지 않았습니다.')
    const url = new URL(JUSO_URL)
    url.search = new URLSearchParams({
      confmKey: key,
      currentPage: String(page),
      countPerPage: String(size),
      keyword,
      resultType: 'json',
    }).toString()

    let results: JusoResults
    try {
      const response = await fetch(url, {signal: AbortSignal.timeout(10_000)})
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      results = ((await response.json()) as {results: JusoResults}).results
      if (!results?.common) throw new Error('응답 형식이 다릅니다.')
    } catch {
      // 원본 예외에는 키가 든 URL이 담길 수 있어 넘기지 않는다.
      throw new JusoError('주소 검색 서버에 연결하지 못했습니다.')
    }
    return parse(results)
  }
}
