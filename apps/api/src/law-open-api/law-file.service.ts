import {LawConnectionError, LawResponseError} from '@/common/errors/law.error'
import {fetchFile} from '@/common/http/fetch-json'
import {toLawFileUrl} from '@/common/utils/legal-blocks'
import {type LawFile, toLawFile} from '@/law-open-api/utils/law-file'
import {Injectable} from '@nestjs/common'

const FILE_FETCH_OPTIONS = {timeoutMs: 20_000, retries: 2}

/** 별표 파일과 조문 속 그림 내려받기. 인증키가 필요 없다 */
@Injectable()
export class LawFileService {
  // 응답에 적힌 주소를 그대로 부르므로 법제처 주소인지 확인한다
  async download(link: string): Promise<LawFile> {
    const url = toLawFileUrl(link)
    LawResponseError.assert(url, '법제처 파일 주소가 아닙니다')
    const {bytes, disposition} = await fetchFile(
      url,
      LawConnectionError,
      FILE_FETCH_OPTIONS,
    )
    return toLawFile(bytes, disposition)
  }
}
