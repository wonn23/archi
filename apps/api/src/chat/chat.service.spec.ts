import type {ReviewSiteService} from '@/common/review/review-site.service'
import type {
  ChunkSearchParams,
  FoundChunk,
  LawChunkService,
} from '@/law/law-chunk.service'
import {describe, expect, it, vi} from 'vitest'
import type {AnswerModelService} from './answer-model.service'
import {ChatService} from './chat.service'

const PNU = '4715010500102980003'

const chunkOf = (lawName: string): FoundChunk => ({
  id: lawName,
  matchedBy: '의미',
  score: 0.7,
  lawName,
  path: '제1조',
  title: '',
  seq: 0,
  content: `${lawName} 제1조\n본문`,
  sourceUrl: `https://example.com/${lawName}`,
})

const setUp = () => {
  const search = vi.fn(async (params: ChunkSearchParams) => {
    const {kind} = params
    return [chunkOf(`${kind} 하나`)]
  })
  const ask = vi.fn(async (_rules: string, _text: string) => ({
    text: '답입니다[3].',
    model: '시험 모델',
  }))
  const service = new ChatService(
    {
      search,
      withNeighbors: async (found: FoundChunk[]) => found,
    } as unknown as LawChunkService,
    {
      getReviewSite: async () => {
        throw new Error('대지 정보 없음')
      },
    } as unknown as ReviewSiteService,
    {ask} as unknown as AnswerModelService,
  )
  return {service, search, ask}
}

describe('ChatService', () => {
  it('행정규칙도 찾아 법령과 조례 뒤에 근거로 보낸다', async () => {
    const {service, ask} = setUp()
    const {sources} = await service.answer({question: '난간 높이', pnu: PNU})
    const [, text] = ask.mock.calls[0]!
    expect(text).toMatch(
      /\[1\] 법령 하나[^]*\[2\] 자치법규 하나[^]*\[3\] 행정규칙 하나/,
    )
    expect(sources.map(({lawName}) => lawName)).toEqual(['행정규칙 하나'])
  })

  it('행정규칙은 지역을 가리지 않고 찾는다', async () => {
    const {service, search} = setUp()
    await service.answer({question: '난간 높이', pnu: PNU})
    expect(search).toHaveBeenCalledWith({
      question: '난간 높이',
      kind: '행정규칙',
      limit: 3,
    })
  })
})
