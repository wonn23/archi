import {
  EmbeddingConfigError,
  EmbeddingConnectionError,
  EmbeddingResponseError,
  EmbeddingResultError,
} from '@/common/errors/embedding.error'
import {failureKind} from '@/common/http/fetch-json'
import type {EmbeddingsInterface} from '@langchain/core/embeddings'
import {OllamaEmbeddings} from '@langchain/ollama'
import {OpenAIEmbeddings} from '@langchain/openai'
import {Injectable, Logger, type OnModuleInit} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'

/** 벡터의 차원. provision_chunk.embedding 컬럼의 길이와 같아야 한다 */
export const EMBEDDING_DIMENSIONS = 1024

const MAX_RETRIES = 2
// 질문 하나는 보통 1초 안에 온다
const API_TIMEOUT_MS = 15_000

const isExpectedVector = (vector: number[]): boolean =>
  vector.length === EMBEDDING_DIMENSIONS && vector.every(Number.isFinite)

/**
 * 임베딩: 글을 벡터로 바꾼다. 법 조각과 사용자 질문이 같은 모델을 쓰도록 여기서만 한다.
 * 보통은 이 컴퓨터의 Ollama를 쓴다. 운영 서버는 메모리가 적어 모델을 띄울 수 없으므로 EMBEDDING_API_MODEL에
 * OpenRouter의 모델 이름(baai/bge-m3)을 적어 API로 부른다. EMBEDDING_MODEL(bge-m3)과 같은 모델이어야 한다.
 */
@Injectable()
export class EmbeddingService implements OnModuleInit {
  private readonly logger = new Logger(EmbeddingService.name)

  constructor(private readonly config: ConfigService) {}

  // 검토 API는 임베딩 없이도 되므로 서버는 켜고 알리기만 한다. 임베딩을 부르면 오류를 낸다
  onModuleInit() {
    const model = this.config.get<string>('EMBEDDING_MODEL')
    if (!model)
      this.logger.warn(
        'EMBEDDING_MODEL이 없어 임베딩과 조문 검색을 쓸 수 없습니다',
      )
  }

  /** 쓰고 있는 모델 이름. 벡터는 같은 모델끼리만 견줄 수 있어 조각과 함께 저장한다 */
  get model(): string {
    const model = this.config.get<string>('EMBEDDING_MODEL')
    EmbeddingConfigError.assert(model)
    return model
  }

  /** 글마다 벡터 하나를 같은 순서로 돌려준다. */
  async embedTexts(texts: string[]): Promise<number[][]> {
    if (texts.length === 0) return []
    const vectors = await this.createClient()
      .embedDocuments(texts)
      .catch((error: unknown) => {
        const answered = (error ?? {}) as Record<string, unknown>
        // Ollama는 status_code와 error에, OpenRouter는 status와 message에 담는다
        const status = answered.status_code ?? answered.status
        const message = answered.status_code ? answered.error : answered.message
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

  private createClient(): EmbeddingsInterface {
    const {model} = this
    const apiModel = this.config.get<string>('EMBEDDING_API_MODEL')
    if (!apiModel)
      return new OllamaEmbeddings({
        model,
        baseUrl: 'http://localhost:11434',
        // 모델이 받을 수 있는 길이를 넘으면 뒤를 조용히 자르지 않고 오류로 알린다
        truncate: false,
        maxRetries: MAX_RETRIES,
      })
    const apiKey = this.config.get<string>('OPENROUTER_API_KEY')
    const baseURL = this.config.get<string>('OPENROUTER_BASE_URL')
    EmbeddingConfigError.assert(apiKey && baseURL)
    return new OpenAIEmbeddings({
      model: apiModel,
      apiKey,
      configuration: {baseURL},
      encodingFormat: 'float',
      stripNewLines: false,
      maxRetries: MAX_RETRIES,
      timeout: API_TIMEOUT_MS,
    })
  }
}
