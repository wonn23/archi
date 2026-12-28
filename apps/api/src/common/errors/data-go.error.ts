import {MakeErrorClass} from 'fejl'

/** 공공데이터포털 인증키 환경변수(DATA_GO_KR_KEY)가 없음. */
export class DataGoConfigError extends MakeErrorClass(
  'DATA_GO_KR_KEY가 설정되지 않았습니다',
  {
    statusCode: 500,
  },
) {}

/** 공공데이터포털 서버에 닿지 못했거나 HTTP 오류 상태로 응답함. */
export class DataGoConnectionError extends MakeErrorClass(
  '공공데이터포털 서버에 연결하지 못했습니다',
  {statusCode: 502},
) {}

/** 공공데이터포털 응답이 예상한 형식이 아님. */
export class DataGoResponseError extends MakeErrorClass(
  '공공데이터포털 응답 형식이 올바르지 않습니다',
  {statusCode: 502},
) {}

/** 공공데이터포털이 오류 코드(SERVICE_KEY_IS_NOT_REGISTERED_ERROR 등)로 응답함. 메시지는 포털이 보낸 것을 그대로 쓴다. */
export class DataGoResultError extends MakeErrorClass(
  '공공데이터포털이 오류로 응답했습니다',
  {
    statusCode: 502,
  },
) {}
