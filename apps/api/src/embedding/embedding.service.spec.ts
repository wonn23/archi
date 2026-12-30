import {afterEach, describe, expect, it, vi} from 'vitest'
import {OllamaEmbeddings} from '@langchain/ollama'
import {
  EmbeddingConnectionError,
  EmbeddingResponseError,
  EmbeddingResultError,
} from '@/common/errors/embedding.error'
import {EMBEDDING_DIMENSIONS, EmbeddingService} from './embedding.service'

const vectorOf = (value: number, length = EMBEDDING_DIMENSIONS): number[] =>
  Array(length).fill(value)

const mockEmbed = () => vi.spyOn(OllamaEmbeddings.prototype, 'embedDocuments')

describe('EmbeddingService', () => {
  afterEach(() => vi.restoreAllMocks())

  it('글마다 벡터 하나를 같은 순서로 돌려준다', async () => {
    const vectors = [vectorOf(1), vectorOf(2)]
    const embed = mockEmbed().mockResolvedValue(vectors)
    const service = new EmbeddingService()
    expect(await service.embedTexts(['가', '나'])).toEqual(vectors)
    expect(embed).toHaveBeenCalledWith(['가', '나'])
  })

  it('글이 없으면 서버를 부르지 않는다', async () => {
    const embed = mockEmbed()
    expect(await new EmbeddingService().embedTexts([])).toEqual([])
    expect(embed).not.toHaveBeenCalled()
  })

  it.each([
    ['개수', [vectorOf(1)]],
    ['차원', [vectorOf(1), vectorOf(2, 768)]],
    ['숫자', [vectorOf(1), vectorOf(NaN)]],
  ])('벡터의 %s가 맞지 않으면 오류를 낸다', async (_, vectors) => {
    mockEmbed().mockResolvedValue(vectors)
    await expect(
      new EmbeddingService().embedTexts(['가', '나']),
    ).rejects.toThrow(EmbeddingResponseError)
  })

  it('서버가 보낸 오류와 연결 실패를 구분한다', async () => {
    const service = new EmbeddingService()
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
})
