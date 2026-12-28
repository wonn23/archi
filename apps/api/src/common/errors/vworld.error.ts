import {MakeErrorClass} from 'fejl'

/** 브이월드 인증키 환경변수(VWORLD_KR_KEY)가 없음. */
export class VworldConfigError extends MakeErrorClass(
  'VWORLD_KR_KEY가 설정되지 않았습니다',
  {
    statusCode: 500,
  },
) {}

/** 브이월드 서버에 닿지 못했거나 HTTP 오류 상태로 응답함. */
export class VworldConnectionError extends MakeErrorClass(
  '브이월드 서버에 연결하지 못했습니다',
  {
    statusCode: 502,
  },
) {}

/** 브이월드 응답이 예상한 형식이 아님. */
export class VworldResponseError extends MakeErrorClass(
  '브이월드 응답 형식이 올바르지 않습니다',
  {
    statusCode: 502,
  },
) {}

/** 브이월드가 오류 코드(INCORRECT_KEY 등)로 응답함. 메시지는 브이월드가 보낸 것을 그대로 쓴다. */
export class VworldResultError extends MakeErrorClass(
  '브이월드가 오류로 응답했습니다',
  {
    statusCode: 502,
  },
) {}
