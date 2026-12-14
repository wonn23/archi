import {MakeErrorClass} from 'fejl'

/** juso.go.kr 팝업 승인키 환경변수(JUSO_GO_KR_POPUP_KEY)가 없음. */
export class JusoConfigError extends MakeErrorClass('JUSO_GO_KR_POPUP_KEY가 설정되지 않았습니다', {
  statusCode: 500,
}) {}
