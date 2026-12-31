import {
  AnswerModelBusyError,
  AnswerModelConfigError,
  AnswerModelConnectionError,
  AnswerModelResponseError,
  AnswerModelResultError,
} from '@/common/errors/answer-model.error'
import {failureKind} from '@/common/http/fetch-json'
import {ChatOpenAI} from '@langchain/openai'
import {Injectable, Logger} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'

export interface ModelAnswer {
  text: string
  model: string
}

// 무료 모델은 붐비면 오래 걸린다. 운영 화면이 거치는 Vercel은 120초까지 기다리므로 조문 찾는 시간을 남긴다
const TIMEOUT_MS = 90_000
// 다시 부른 것도 하루 한도에 들고, 화면에서 다시 시도할 수 있어 저절로 다시 부르지 않는다
const MAX_RETRIES = 0
const MAX_ANSWER_TOKENS = 4096
const TOO_MANY_REQUESTS = 429

const toAnswerModelError = (error: unknown): Error => {
  const {status, message} = (error ?? {}) as Record<string, unknown>
  if (status === TOO_MANY_REQUESTS)
    return new AnswerModelBusyError(undefined, {status})
  const isAnswered = typeof status === 'number'
  if (isAnswered)
    return new AnswerModelResultError(
      typeof message === 'string' ? message : undefined,
      {status},
    )
  return new AnswerModelConnectionError(undefined, failureKind(error))
}

/** 답변 AI: 지시와 질문을 보내 글을 받는다. 어느 회사의 어떤 모델을 쓰는지는 여기와 환경 변수에서만 정한다. */
@Injectable()
export class AnswerModelService {
  private readonly logger = new Logger(AnswerModelService.name)

  constructor(private readonly config: ConfigService) {}

  async ask(rules: string, question: string): Promise<ModelAnswer> {
    const apiKey = this.config.get<string>('OPENROUTER_API_KEY')
    const baseURL = this.config.get<string>('OPENROUTER_BASE_URL')
    const model = this.config.get<string>('LLM_MODEL')
    AnswerModelConfigError.assert(apiKey && baseURL && model)
    const llm = new ChatOpenAI({
      model,
      apiKey,
      configuration: {baseURL},
      temperature: 0,
      maxTokens: MAX_ANSWER_TOKENS,
      maxRetries: MAX_RETRIES,
      timeout: TIMEOUT_MS,
    })
    const {text, usage_metadata, response_metadata} = await llm
      .invoke([
        {role: 'system', content: rules},
        {role: 'user', content: question},
      ])
      .catch((error: unknown) => {
        throw toAnswerModelError(error)
      })
    const {finish_reason: finishReason} = response_metadata
    const isFinished = finishReason === 'stop'
    AnswerModelResponseError.assert(isFinished && text.trim(), undefined, {
      finishReason,
    })
    this.logger.log(
      `${model}: 입력 ${usage_metadata?.input_tokens}토큰, 출력 ${usage_metadata?.output_tokens}토큰`,
    )
    return {text: text.trim(), model}
  }
}
