import type {ChatAnswer, ChatPlan, ChatRequest} from '@archi/types'
import {useMutation} from '@tanstack/react-query'
import {isNumber, mapValues, omitBy, round} from 'lodash'
import {postApi} from '@/lib/api'

export const officialSource = (url: string) => {
  if (!/^https:\/\/(?:www\.)?law\.go\.kr\//i.test(url)) return null
  const date = new URL(url).searchParams.get('efYd')
  const effective = date?.match(/^(\d{4})(\d{2})(\d{2})$/)
  return {url, effectiveDate: effective?.slice(1).join('. ')}
}

/** 입력하지 않았거나 0인 값은 보내지 않는다. 토지대장 면적은 소수가 길어 api가 받는 넷째 자리로 맞춘다. */
export const toChatPlan = (
  values: Record<keyof ChatPlan, string | number | null | undefined>,
): ChatPlan =>
  omitBy(
    mapValues(values, (value) => (isNumber(value) ? round(value, 4) : value)),
    (value) => !value,
  )

export const parseChat = (data: ChatAnswer) => {
  const valid =
    typeof data?.answer === 'string' &&
    data.answer.trim() &&
    Array.isArray(data.unverifiedReferences) &&
    data.unverifiedReferences.every((value) => typeof value === 'string') &&
    Array.isArray(data.siteFacts) &&
    data.siteFacts.every((value) => typeof value === 'string') &&
    Array.isArray(data.sources) &&
    data.sources.every(
      (source) =>
        source &&
        Number.isInteger(source.number) &&
        [
          source.lawName,
          source.path,
          source.content,
          source.sourceUrl,
          source.title,
        ].every((value) => typeof value === 'string') &&
        source.content.trim(),
    )
  if (!valid) throw new Error('답변 형식을 확인할 수 없습니다.')
  return data
}

export const useAskSiteLawMutation = () =>
  useMutation({
    mutationFn: async (request: ChatRequest) =>
      parseChat(await postApi<ChatAnswer>('/api/chat', request, 200000)),
    retry: false,
  })

// 질문에 있는 낱말만 강조한다. 답변 모델이 정확한 인용 구간을 제공하지 않는다.
export const highlightedText = (
  question: string,
  content: string,
  path: string,
) => {
  const words = question.match(/[가-힣a-zA-Z0-9㎡]{2,}/g) ?? []
  const terms = words
    .map((word) =>
      word.replace(/(에서|으로|까지|인가요|은|는|이|가|을|를|의|과|와)$/, ''),
    )
    .filter((term) => term.length > 1 && content.includes(term))
  if (!terms.length) {
    const index = content.indexOf(path)
    const missing = index < 0 || !path
    if (missing) return [content]
    return [content.slice(0, index), path, content.slice(index + path.length)]
  }
  return content.split(new RegExp('(' + terms.join('|') + ')', 'g'))
}
