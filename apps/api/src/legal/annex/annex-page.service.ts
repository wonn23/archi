import type {AnnexPageRequestDto} from '@/legal/annex/dto/annex-page-request.dto'
import {
  annexViewerUrl,
  findOrdinanceAnnex,
  ordinancePageUrl,
} from '@/legal/annex/utils/annex-page'
import {OrdinanceApiClient} from '@/law-open-api/ordinance-api.client'
import {Injectable, Logger} from '@nestjs/common'

@Injectable()
export class AnnexPageService {
  private readonly logger = new Logger(AnnexPageService.name)

  constructor(private readonly ordinanceApiClient: OrdinanceApiClient) {}

  /** 조례 별표의 본문을 보여 주는 법제처 화면 주소. 일련번호가 없거나 별표를 찾지 못하면 조례 본문 화면 주소를 준다. */
  async findUrl(dto: AnnexPageRequestDto): Promise<string> {
    const {title, annex, serialNo} = dto
    const annexKey = serialNo && (await this.findAnnexKey(serialNo, annex))
    return annexKey
      ? annexViewerUrl(serialNo, annexKey)
      : ordinancePageUrl(title, serialNo)
  }

  private async findAnnexKey(
    serialNo: string,
    annex: string,
  ): Promise<string | undefined> {
    return this.ordinanceApiClient
      .getContent(serialNo)
      .then(({body}) => findOrdinanceAnnex(body, annex)?.별표키)
      .catch((error: unknown) => {
        const name = error instanceof Error ? error.name : '알 수 없는 오류'
        this.logger.warn(
          `자치법규 ${serialNo}의 ${annex}를 찾지 못해 본문 화면으로 보냅니다: ${name}`,
        )
        return undefined
      })
  }
}
