import {MakeErrorClass} from 'fejl'

/** juso.go.kr 팝업 승인키 환경변수(JUSO_GO_KR_POPUP_KEY)가 없음. */
export class JusoConfigError extends MakeErrorClass(
  'JUSO_GO_KR_POPUP_KEY가 설정되지 않았습니다',
  {
    statusCode: 500,
  },
) {}

/** juso.go.kr 서버에 닿지 못했거나 HTTP 오류 상태로 응답함. */
export class JusoConnectionError extends MakeErrorClass(
  'juso.go.kr 서버에 연결하지 못했습니다',
  {
    statusCode: 502,
  },
) {}
