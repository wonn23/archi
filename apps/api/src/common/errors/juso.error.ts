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

/** juso.go.kr 응답이 예상한 형식이 아님. */
export class JusoResponseError extends MakeErrorClass(
  'juso.go.kr 응답 형식이 올바르지 않습니다',
  {
    statusCode: 502,
  },
) {}

/** juso.go.kr가 오류 코드(errorCode)로 응답함. 메시지는 juso.go.kr가 보낸 것을 그대로 쓴다. */
export class JusoResultError extends MakeErrorClass(
  'juso.go.kr가 오류로 응답했습니다',
  {
    statusCode: 502,
  },
) {}
