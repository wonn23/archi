import {MakeErrorClass} from 'fejl'

/** 토지이음 연계 ID·key 환경변수(EUM_GO_KR_ID, EUM_GO_KR_KEY)가 없음. */
export class EumConfigError extends MakeErrorClass(
  '토지이음 연계 ID 또는 key가 설정되지 않았습니다',
  {statusCode: 500},
) {}

/** 토지이음 서버에 닿지 못했거나 HTTP 오류 상태로 응답함. */
export class EumConnectionError extends MakeErrorClass(
  '토지이음 서버에 연결하지 못했습니다',
  {statusCode: 502},
) {}

/** 토지이음 응답이 예상한 형식이 아님. */
export class EumResponseError extends MakeErrorClass(
  '토지이음 응답 형식이 올바르지 않습니다',
  {statusCode: 502},
) {}

/** 토지이음이 오류 코드(ERR-002 등)로 응답함. 메시지는 토지이음이 보낸 것을 그대로 쓴다. */
export class EumResultError extends MakeErrorClass(
  '토지이음이 오류로 응답했습니다',
  {statusCode: 502},
) {}
