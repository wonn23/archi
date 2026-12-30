import {MakeErrorClass} from 'fejl'

export class EmbeddingConnectionError extends MakeErrorClass(
  '임베딩 서버(Ollama)에 연결하지 못했습니다',
  {
    statusCode: 502,
  },
) {}

export class EmbeddingResponseError extends MakeErrorClass(
  '임베딩 서버의 응답이 요청한 글의 개수나 벡터 차원과 맞지 않습니다',
  {
    statusCode: 502,
  },
) {}

export class EmbeddingResultError extends MakeErrorClass(
  '임베딩 서버가 오류로 응답했습니다',
  {
    statusCode: 502,
  },
) {}
