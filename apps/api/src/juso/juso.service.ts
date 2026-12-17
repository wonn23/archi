import {JusoConfigError, JusoConnectionError} from '@/common/errors/juso.error'
import {fetchJson} from '@/common/http/fetch-json'
import {JusoSearchRequestDto} from '@/juso/dto/juso-search-request.dto'
import {JusoSearchResultDto} from '@/juso/dto/juso-search-result.dto'
import {jusoSearchUrl, toJusoSearchResult} from '@/juso/utils/juso'
import {popupOpenPage} from '@/juso/utils/juso-popup'
import {Injectable} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'

@Injectable()
export class JusoService {
  constructor(private readonly config: ConfigService) {}

  async search(req: JusoSearchRequestDto): Promise<JusoSearchResultDto> {
    const key = this.config.get<string>('JUSO_GO_KR_ROAD_SEARCH_KEY')
    JusoConfigError.assert(key, undefined, {env: 'JUSO_GO_KR_ROAD_SEARCH_KEY'})
    return toJusoSearchResult(
      await fetchJson(jusoSearchUrl(req, key), JusoConnectionError),
    )
  }

  popupPage(returnPath: string): string {
    const key = this.config.get<string>('JUSO_GO_KR_POPUP_KEY')
    JusoConfigError.assert(key, undefined, {env: 'JUSO_GO_KR_POPUP_KEY'})
    return popupOpenPage(key, returnPath)
  }
}
