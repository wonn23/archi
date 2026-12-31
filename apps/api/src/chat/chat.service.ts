import type {ChatAnswer, ChatRequest} from '@archi/types'
import {LawChunkService} from '@/law/law-chunk.service'
import {Injectable} from '@nestjs/common'
import {AnswerModelService} from './answer-model.service'
import {RULES, toQuestionText} from './utils/answer-prompt'
import {readAnswer, toSources} from './utils/answer-sources'

const LAW_CHUNK_COUNT = 6
const ORDINANCE_CHUNK_COUNT = 5

/** 법규 질문에 조문을 찾아 답한다. */
@Injectable()
export class ChatService {
  constructor(
    private readonly lawChunkService: LawChunkService,
    private readonly answerModelService: AnswerModelService,
  ) {}

  async answer(request: ChatRequest): Promise<ChatAnswer> {
    const {question, pnu: regionCode} = request
    // 한 번에 찾으면 한쪽이 순위를 다 차지할 수 있어 국가 법령과 조례를 따로 찾는다
    const hits = await Promise.all([
      this.lawChunkService.search({
        question,
        kind: '법령',
        limit: LAW_CHUNK_COUNT,
      }),
      this.lawChunkService.search({
        question,
        kind: '자치법규',
        regionCode,
        limit: ORDINANCE_CHUNK_COUNT,
      }),
    ])
    const chunks = await this.lawChunkService.withNeighbors(hits.flat())
    const context = toSources(chunks)
    const {text, model} = await this.answerModelService.ask(
      RULES,
      toQuestionText(context, question),
    )
    return {...readAnswer(text, context), model}
  }
}
