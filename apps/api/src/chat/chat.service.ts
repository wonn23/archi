import type {ChatAnswer, ChatRequest} from '@archi/types'
import {
  type ReviewSite,
  ReviewSiteService,
} from '@/common/review/review-site.service'
import {seoulToday} from '@/common/utils/seoul-today'
import {type FoundChunk, LawChunkService} from '@/law/law-chunk.service'
import {Injectable, Logger} from '@nestjs/common'
import {AnswerModelService} from './answer-model.service'
import {RULES, toQuestionText} from './utils/answer-prompt'
import {readAnswer, toSources} from './utils/answer-sources'
import {toPlainAnswer} from './utils/plain-answer'
import {toSiteFacts} from './utils/site-facts'

const LAW_CHUNK_COUNT = 6
const ORDINANCE_CHUNK_COUNT = 5
// 정답을 아는 행정규칙 질문 24개의 답이 모두 3위 안에 있었다
const ADMINISTRATIVE_RULE_CHUNK_COUNT = 3
// 용도지역을 붙여 한 번 더 찾을 때 종류마다 더하는 조각 수
const ZONE_CHUNK_COUNT = 2

/** 법규 질문에 조문을 찾아 답한다. */
@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name)

  constructor(
    private readonly lawChunkService: LawChunkService,
    private readonly reviewSiteService: ReviewSiteService,
    private readonly answerModelService: AnswerModelService,
  ) {}

  async answer(request: ChatRequest): Promise<ChatAnswer> {
    const {question, pnu, plan} = request
    const [site, questionHits, ruleHits] = await Promise.all([
      this.findSite(pnu),
      this.search(question, pnu, LAW_CHUNK_COUNT, ORDINANCE_CHUNK_COUNT),
      this.searchAdministrativeRules(question),
    ])
    const zoneHits = await this.searchByZone(question, pnu, site)
    const hits = [...questionHits, ...zoneHits, ...ruleHits]
    const chunks = await this.lawChunkService.withNeighbors(hits)
    const context = toSources(chunks)
    const siteFacts = toSiteFacts(site, plan)
    const {text, model} = await this.answerModelService.ask(
      RULES,
      toQuestionText(context, siteFacts, question),
    )
    return {...readAnswer(toPlainAnswer(text), context), siteFacts, model}
  }

  // 한 번에 찾으면 한쪽이 순위를 다 차지할 수 있어 국가 법령과 조례를 따로 찾는다
  private async search(
    question: string,
    regionCode: string,
    lawLimit: number,
    ordinanceLimit: number,
  ): Promise<FoundChunk[]> {
    const hits = await Promise.all([
      this.lawChunkService.search({question, kind: '법령', limit: lawLimit}),
      this.lawChunkService.search({
        question,
        kind: '자치법규',
        regionCode,
        limit: ordinanceLimit,
      }),
    ])
    return hits.flat()
  }

  // 고시·훈령 같은 행정규칙. 법령·조례와 자리를 다투지 않게 따로 찾고, 용도지역과는 거의 상관없어 질문만으로 찾는다
  private searchAdministrativeRules(question: string): Promise<FoundChunk[]> {
    return this.lawChunkService.search({
      question,
      kind: '행정규칙',
      limit: ADMINISTRATIVE_RULE_CHUNK_COUNT,
    })
  }

  // '공장을 지을 수 있나요?'의 답은 용도지역마다 다른 별표에 있다. 용도지역을 늘 붙이면 조경이나 승강기 같은
  // 질문에서 맞는 조문이 밀려나므로, 질문만으로 찾은 결과는 그대로 두고 조금만 더한다
  private async searchByZone(
    question: string,
    pnu: string,
    site: ReviewSite | null,
  ): Promise<FoundChunk[]> {
    const names = (site?.zones ?? [])
      .map(({name}) => name)
      .filter((name) => !question.includes(name))
    if (names.length === 0) return []
    return this.search(
      `${names.join(' ')} ${question}`,
      pnu,
      ZONE_CHUNK_COUNT,
      ZONE_CHUNK_COUNT,
    )
  }

  // 용도지역을 읽지 못해도 조문을 찾아 답할 수 있다. 원본 예외에는 키가 든 URL이 있을 수 있어 이름만 남긴다
  private async findSite(pnu: string): Promise<ReviewSite | null> {
    return this.reviewSiteService
      .getReviewSite(pnu, seoulToday())
      .catch((error: unknown) => {
        const name = error instanceof Error ? error.name : '알 수 없는 오류'
        this.logger.warn(`질문한 대지의 정보를 읽지 못했습니다(${name})`)
        return null
      })
  }
}
