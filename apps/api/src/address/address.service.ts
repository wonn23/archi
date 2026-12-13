import {JusoError} from '@/common/errors/address.error'
import {Injectable} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import {popupOpenPage} from './utils/juso-popup'

@Injectable()
export class AddressService {
  constructor(private readonly config: ConfigService) {}

  /** 팝업 API 승인키로 juso.go.kr 팝업을 여는 페이지. 키는 web 번들에 넣지 않고 여기서만 쓴다. */
  popupPage(returnPath: string): string {
    const key = this.config.get<string>('JUSO_GO_KR_POPUP_KEY')
    JusoError.assert(key, 'JUSO_GO_KR_POPUP_KEY가 설정되지 않았습니다.')
    return popupOpenPage(key, returnPath)
  }
}
