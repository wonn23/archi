import {MakeErrorClass} from 'fejl'

export class EmbeddingConfigError extends MakeErrorClass(
  '임베딩 설정(EMBEDDING_MODEL, EMBEDDING_API_MODEL을 쓰면 OPENROUTER_API_KEY와 OPENROUTER_BASE_URL)이 없습니다',
  {
    statusCode: 500,
  },
) {}

export class EmbeddingConnectionError extends MakeErrorClass(
  '임베딩 서버에 연결하지 못했습니다',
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
