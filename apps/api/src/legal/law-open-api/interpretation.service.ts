import type {
  InterpretationDocument,
  InterpretationSummary,
  LegalSearchResult,
} from '@archi/types'
import {LawConfigError, LawConnectionError} from '@/common/errors/law.error'
import {fetchJson} from '@/common/http/fetch-json'
import {
  type InterpretationSearchParams,
  interpretationDetailUrl,
  interpretationSearchUrl,
  toInterpretationDocument,
  toInterpretationSearchResult,
} from '@/legal/law-open-api/utils/interpretation'
import {Injectable} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'

@Injectable()
export class InterpretationService {
  constructor(private readonly config: ConfigService) {}

  async search(
    params: InterpretationSearchParams,
  ): Promise<LegalSearchResult<InterpretationSummary>> {
    return toInterpretationSearchResult(
      await fetchJson(
        interpretationSearchUrl(params, this.authKey()),
        LawConnectionError,
      ),
    )
  }

  async getDocument(interpretationId: string): Promise<InterpretationDocument> {
    return toInterpretationDocument(
      await fetchJson(
        interpretationDetailUrl(interpretationId, this.authKey()),
        LawConnectionError,
      ),
    )
  }

  private authKey(): string {
    const key = this.config.get<string>('OPEN_LAW_GO_KR_KEY')
    LawConfigError.assert(key, undefined, {env: 'OPEN_LAW_GO_KR_KEY'})
    return key
  }
}
