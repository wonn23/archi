import {afterEach, describe, expect, it, vi} from 'vitest'
import type {ConfigService} from '@nestjs/config'
import {OllamaEmbeddings} from '@langchain/ollama'
import {OpenAIEmbeddings} from '@langchain/openai'
import {
  EmbeddingConfigError,
  EmbeddingConnectionError,
  EmbeddingResponseError,
  EmbeddingResultError,
} from '@/common/errors/embedding.error'
import {EMBEDDING_DIMENSIONS, EmbeddingService} from './embedding.service'

const vectorOf = (value: number, length = EMBEDDING_DIMENSIONS): number[] =>
  Array(length).fill(value)

const mockEmbed = () => vi.spyOn(OllamaEmbeddings.prototype, 'embedDocuments')

const createService = (model: string | undefined = 'bge-m3') =>
  new EmbeddingService({
    get: (name: string) => (name === 'EMBEDDING_MODEL' ? model : undefined),
  } as unknown as ConfigService)

const createApiService = (env: Record<string, string> = {}) =>
  new EmbeddingService({
    get: (name: string) =>
      ({
        EMBEDDING_MODEL: 'bge-m3',
        EMBEDDING_API_MODEL: 'baai/bge-m3',
        OPENROUTER_API_KEY: 'x',
        OPENROUTER_BASE_URL: 'http://localhost',
        ...env,
      })[name],
  } as unknown as ConfigService)

describe('EmbeddingService', () => {
  afterEach(() => vi.restoreAllMocks())

  it('글마다 벡터 하나를 같은 순서로 돌려준다', async () => {
    const vectors = [vectorOf(1), vectorOf(2)]
    const embed = mockEmbed().mockResolvedValue(vectors)
    const service = createService()
    expect(await service.embedTexts(['가', '나'])).toEqual(vectors)
    expect(embed).toHaveBeenCalledWith(['가', '나'])
  })

  it('글이 없으면 서버를 부르지 않는다', async () => {
    const embed = mockEmbed()
    expect(await createService().embedTexts([])).toEqual([])
    expect(embed).not.toHaveBeenCalled()
  })

  it.each([
    ['개수', [vectorOf(1)]],
    ['차원', [vectorOf(1), vectorOf(2, 768)]],
    ['숫자', [vectorOf(1), vectorOf(NaN)]],
  ])('벡터의 %s가 맞지 않으면 오류를 낸다', async (_, vectors) => {
    mockEmbed().mockResolvedValue(vectors)
    await expect(createService().embedTexts(['가', '나'])).rejects.toThrow(
      EmbeddingResponseError,
    )
  })

  it('서버가 보낸 오류와 연결 실패를 구분한다', async () => {
    const service = createService()
    const answered = {status_code: 404, error: 'model not found'}
    mockEmbed()
      .mockRejectedValueOnce(Object.assign(new Error(), answered))
      .mockRejectedValueOnce(new TypeError('fetch failed'))
    const missing = service.embedTexts(['가'])
    await expect(missing).rejects.toThrow(EmbeddingResultError)
    await expect(missing).rejects.toThrow('model not found')
    await expect(service.embedTexts(['가'])).rejects.toThrow(
      EmbeddingConnectionError,
    )
  })

  it('모델이 설정되지 않았으면 서버를 부르지 않고 오류를 낸다', async () => {
    const embed = mockEmbed()
    await expect(createService('').embedTexts(['가'])).rejects.toThrow(
      EmbeddingConfigError,
    )
    expect(embed).not.toHaveBeenCalled()
  })

  it('EMBEDDING_API_MODEL이 있으면 Ollama 대신 API를 부르고 오류도 구분한다', async () => {
    const ollama = mockEmbed()
    const answered = Object.assign(new Error('no credits'), {status: 402})
    vi.spyOn(OpenAIEmbeddings.prototype, 'embedDocuments')
      .mockResolvedValueOnce([vectorOf(1)])
      .mockRejectedValueOnce(answered)
    const service = createApiService()
    expect(await service.embedTexts(['가'])).toEqual([vectorOf(1)])
    expect(service.model).toBe('bge-m3')
    const failed = service.embedTexts(['가'])
    await expect(failed).rejects.toThrow(EmbeddingResultError)
    await expect(failed).rejects.toThrow('no credits')
    await expect(
      createApiService({OPENROUTER_API_KEY: ''}).embedTexts(['가']),
    ).rejects.toThrow(EmbeddingConfigError)
    expect(ollama).not.toHaveBeenCalled()
  })
})
