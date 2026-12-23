import {MakeErrorClass} from 'fejl'

/** 슬랙 서버에 닿지 못함. */
export class SlackConnectionError extends MakeErrorClass(
  '슬랙 서버에 연결하지 못했습니다',
  {statusCode: 502},
) {}

/** 슬랙이 성공(HTTP 200, 본문 ok)이 아닌 응답을 줌. */
export class SlackResponseError extends MakeErrorClass(
  '슬랙이 메시지를 받지 않았습니다',
  {statusCode: 502},
) {}
