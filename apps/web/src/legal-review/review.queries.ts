import {validSupplement} from './supplement'
import type {
  LegalReviewRequest,
  LegalReviewResponse,
  LegalSearchFailure,
  LegalRuleStatus,
} from '@archi/types'
import {useMutation} from '@tanstack/react-query'
import axios from 'axios'
import {checkedStatus, ruleStatusEnabled} from './ruleStatus'

export class ReviewError extends Error {
  constructor(
    message: string,
    readonly retryable: boolean,
  ) {
    super(message)
  }
}

export const requestReview = async (
  input: LegalReviewRequest,
  signal: AbortSignal,
) => {
  try {
    const {data} = await axios.post<LegalReviewResponse>(
      '/api/legal/reviews',
      input,
      {signal, timeout: 20000},
    )
    if (
      data?.complete !== false ||
      data.automaticComparison !== false ||
      !data.runId ||
      data.asOf !== input.asOf ||
      data.jurisdiction !== input.jurisdiction ||
      !Array.isArray(data.items) ||
      !Array.isArray(data.routes) ||
      !data.progress ||
      !validSupplement(data) ||
      !Array.isArray(data.pendingPaths) ||
      data.items.some(
        (item) =>
          item.applicability !== '미확인' ||
          item.verdict !== '보류' ||
          !Array.isArray(item.branches),
      )
    )
      throw new ReviewError('요청 조건과 탐색 응답을 확인할 수 없습니다.', true)
    return data
  } catch (error) {
    if (!axios.isAxiosError<LegalSearchFailure>(error)) throw error
    const failure = error.response?.data?.error
    const invalid = error.response?.status === 400
    throw new ReviewError(
      failure?.message ||
        (invalid
          ? '관할 코드, 날짜와 입력 형식을 확인하세요.'
          : '탐색 자료를 불러오지 못했습니다.'),
      failure?.retryable ?? !invalid,
    )
  }
}

const requestStatus = async (
  input: LegalReviewRequest,
  signal: AbortSignal,
) => {
  try {
    const {data} = await axios.post<LegalRuleStatus>(
      '/api/legal/rule-status',
      input,
      {signal, timeout: 20000},
    )
    return data
  } catch (error) {
    if (
      axios.isAxiosError<LegalSearchFailure>(error) &&
      error.response?.status === 400
    )
      throw new ReviewError(
        error.response.data?.error?.message || '입력 조건을 확인하세요.',
        false,
      )
    throw new ReviewError(
      '검수 상태를 확인하지 못했습니다. 직접 검색하거나 다시 조회해 주세요.',
      true,
    )
  }
}

const explore = async (input: LegalReviewRequest, signal: AbortSignal) => {
  if (!ruleStatusEnabled) return {review: await requestReview(input, signal)}
  const [result, rule] = await Promise.allSettled([
    requestReview(input, signal),
    requestStatus(input, signal),
  ])
  if (rule.status === 'rejected') throw rule.reason
  if (result.status === 'rejected' && rule.value?.generationId !== null)
    throw result.reason
  const review = result.status === 'fulfilled' ? result.value : undefined
  const status = checkedStatus(
    rule.value,
    input,
    review?.generationId,
    review?.catalog,
  )
  return {review: status.generationId === null ? undefined : review, status}
}

// 입력과 응답은 패널을 닫을 때 폐기하며 연결 복구 후 자동 재전송하지 않는다.
export const useLegalReviewMutation = () =>
  useMutation({
    mutationFn: ({
      input,
      signal,
    }: {
      input: LegalReviewRequest
      signal: AbortSignal
    }) => explore(input, signal),
    retry: false,
    networkMode: 'always',
    gcTime: 0,
  })
