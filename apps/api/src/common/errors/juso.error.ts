import {MakeErrorClass} from 'fejl'

export class JusoConfigError extends MakeErrorClass(
  'juso.go.kr 인증키가 설정되지 않았습니다',
  {
    statusCode: 500,
  },
) {}

export class JusoConnectionError extends MakeErrorClass(
  'juso.go.kr 서버에 연결하지 못했습니다',
  {
    statusCode: 502,
  },
) {}

export class JusoResponseError extends MakeErrorClass(
  'juso.go.kr 응답 형식이 올바르지 않습니다',
  {
    statusCode: 502,
  },
) {}

export class JusoResultError extends MakeErrorClass(
  'juso.go.kr가 오류로 응답했습니다',
  {
    statusCode: 502,
  },
) {}

/** 검색어를 고치면 되는 거절. 서버 장애인 JusoResultError와 구분한다. */
export class JusoKeywordError extends MakeErrorClass(
  '검색어를 더 자세히 입력해 주세요',
  {
    statusCode: 400,
  },
) {}
