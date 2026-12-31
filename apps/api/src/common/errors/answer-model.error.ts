import {MakeErrorClass} from 'fejl'

export class AnswerModelConfigError extends MakeErrorClass(
  '답변 AI 설정(OPENROUTER_API_KEY, OPENROUTER_BASE_URL, LLM_MODEL)이 없습니다',
  {
    statusCode: 500,
  },
) {}

export class AnswerModelConnectionError extends MakeErrorClass(
  '답변 AI 서버에 연결하지 못했습니다',
  {
    statusCode: 502,
  },
) {}

export class AnswerModelBusyError extends MakeErrorClass(
  '답변 AI의 호출 한도를 넘었습니다. 잠시 후 다시 질문하세요',
  {
    statusCode: 503,
  },
) {}

export class AnswerModelResponseError extends MakeErrorClass(
  '답변 AI가 답변을 끝까지 만들지 못했습니다. 다시 질문하세요',
  {
    statusCode: 502,
  },
) {}

export class AnswerModelResultError extends MakeErrorClass(
  '답변 AI가 오류로 응답했습니다',
  {
    statusCode: 502,
  },
) {}
