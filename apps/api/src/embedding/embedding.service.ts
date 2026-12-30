import {
  EmbeddingConnectionError,
  EmbeddingResponseError,
  EmbeddingResultError,
} from '@/common/errors/embedding.error'
import {failureKind} from '@/common/http/fetch-json'
import {OllamaEmbeddings} from '@langchain/ollama'
import {Injectable} from '@nestjs/common'

/** 임베딩 모델 이름. 바꾸면 저장한 조각을 모두 다시 임베딩해야 한다 */
export const EMBEDDING_MODEL = 'mxbai-embed-large'

/** 벡터의 차원. provision_chunk.embedding 컬럼의 길이와 같아야 한다 */
export const EMBEDDING_DIMENSIONS = 1024

const isExpectedVector = (vector: number[]): boolean =>
  vector.length === EMBEDDING_DIMENSIONS && vector.every(Number.isFinite)

/** 임베딩: 글을 벡터로 바꾼다. 법 조각과 사용자 질문이 같은 모델을 쓰도록 여기서만 한다. */
@Injectable()
export class EmbeddingService {
  private readonly embeddings = new OllamaEmbeddings({
    model: EMBEDDING_MODEL,
    baseUrl: 'http://localhost:11434',
    // 모델이 받을 수 있는 길이를 넘으면 뒤를 조용히 자르지 않고 오류로 알린다
    truncate: false,
    maxRetries: 2,
  })

  /** 글마다 벡터 하나를 같은 순서로 돌려준다. */
  async embedTexts(texts: string[]): Promise<number[][]> {
    if (texts.length === 0) return []
    const vectors = await this.embeddings
      .embedDocuments(texts)
      .catch((error: unknown) => {
        const {status_code: status, error: message} = (error ?? {}) as Record<
          string,
          unknown
        >
        const isAnswered = typeof status === 'number'
        if (isAnswered)
          throw new EmbeddingResultError(
            typeof message === 'string' ? message : undefined,
            {status},
          )
        throw new EmbeddingConnectionError(undefined, failureKind(error))
      })
    const isSameCount = vectors?.length === texts.length
    EmbeddingResponseError.assert(
      isSameCount && vectors.every(isExpectedVector),
      undefined,
      {
        textCount: texts.length,
        vectorCount: vectors?.length,
        dimensions: vectors?.[0]?.length,
      },
    )
    return vectors
  }
}
