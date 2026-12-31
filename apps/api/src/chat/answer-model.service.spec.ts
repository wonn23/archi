import {
  AnswerModelBusyError,
  AnswerModelConfigError,
  AnswerModelConnectionError,
  AnswerModelResponseError,
  AnswerModelResultError,
} from '@/common/errors/answer-model.error'
import {ChatOpenAI} from '@langchain/openai'
import type {ConfigService} from '@nestjs/config'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {AnswerModelService} from './answer-model.service'

const createService = (value = 'x') =>
  new AnswerModelService({get: () => value} as unknown as ConfigService)

const mockInvoke = (text = '답변', finish_reason = 'stop') =>
  vi.spyOn(ChatOpenAI.prototype, 'invoke').mockResolvedValue({
    text,
    response_metadata: {finish_reason},
  } as never)

describe('AnswerModelService', () => {
  afterEach(() => vi.restoreAllMocks())

  it('규칙과 질문을 나누어 보내고 글을 돌려준다', async () => {
    const invoke = mockInvoke(' 답변 ')
    expect(await createService().ask('규칙', '질문')).toEqual({
      text: '답변',
      model: 'x',
    })
    expect(invoke).toHaveBeenCalledWith([
      {role: 'system', content: '규칙'},
      {role: 'user', content: '질문'},
    ])
  })

  it('설정이 없으면 부르지 않는다', async () => {
    const invoke = mockInvoke()
    await expect(createService('').ask('규칙', '질문')).rejects.toThrow(
      AnswerModelConfigError,
    )
    expect(invoke).not.toHaveBeenCalled()
  })

  it.each([
    ['길이 제한으로 잘린 답변', '답', 'length'],
    ['빈 답변', ' ', 'stop'],
  ])('%s은 돌려주지 않는다', async (_, text, reason) => {
    mockInvoke(text, reason)
    await expect(createService().ask('규칙', '질문')).rejects.toThrow(
      AnswerModelResponseError,
    )
  })

  it.each([
    ['호출 한도 초과', {status: 429}, AnswerModelBusyError],
    ['서버가 보낸 오류', {status: 400}, AnswerModelResultError],
    ['연결 실패', {}, AnswerModelConnectionError],
  ])('%s를 구분한다', async (_, attrs, expected) => {
    vi.spyOn(ChatOpenAI.prototype, 'invoke').mockRejectedValue(
      Object.assign(new Error('실패'), attrs),
    )
    await expect(createService().ask('규칙', '질문')).rejects.toThrow(expected)
  })
})
