import type {IndividualReviewChange, RuleRow, RuleSetDetail} from '@archi/types'
import {ApiError} from '@/lib/api'
import {ruleSetLabel} from './ruleSetFilters'

export const editionOf = (row: RuleRow) => {
  const {
    sourceTitle,
    effectiveFrom,
    promulgationNo,
    jurisdiction,
    authorityLevel,
    ruleSetId,
  } = row
  const complete = sourceTitle && effectiveFrom && promulgationNo
  return JSON.stringify([
    jurisdiction,
    authorityLevel,
    sourceTitle,
    effectiveFrom,
    promulgationNo,
    complete ? null : ruleSetId,
  ])
}

export const reviewEntries = (sets: RuleSetDetail[]) =>
  sets.flatMap((set) => {
    const {basis, rules, status, type} = set
    const texts = new Map(basis.map((item) => [item.id, item.text.trim()]))
    const inactive = status === '폐기' || status === '미수집'
    return rules.map((row) => {
      const {id, review, sourceText, revisionNote, category, ruleSetId} = row
      const readOnly = inactive || !review || review.status === '폐기'
      const missing =
        !sourceText.trim() ||
        !review?.basisIds.length ||
        review.basisIds.some((key) => !texts.get(key))
      const blocked =
        review?.blockedReason ||
        revisionNote ||
        (missing ? '근거 원문 또는 판본이 부족합니다.' : '')
      const edition = editionOf(row)
      const key = JSON.stringify([
        edition,
        ruleSetId,
        id,
        review?.version,
        review?.token,
      ])
      const tab = type === '건폐율용적률' ? category : ruleSetLabel(type)
      return {
        row,
        set,
        key,
        edition,
        tab,
        readOnly,
        blocked,
        canApprove: !readOnly && !blocked && review?.status !== '확인',
      }
    })
  })
export type Entry = ReturnType<typeof reviewEntries>[number]
export type Decision = IndividualReviewChange['status']

export const makeRequest = (
  entry: Entry,
  status: Decision,
  checkedBy: string,
  reason: string,
  requests: Map<string, string>,
) => {
  const {
    row: {id, review},
    key,
    readOnly,
    canApprove,
  } = entry
  const invalid =
    readOnly ||
    !review ||
    !checkedBy.trim() ||
    (status === '확인' ? !canApprove : !reason.trim())
  if (invalid || !review)
    throw new Error('검수 대상과 입력 내용을 다시 확인하세요.')
  const {version, token} = review
  const signature = JSON.stringify([key, status, checkedBy, reason])
  const requestId = requests.get(signature) ?? crypto.randomUUID()
  requests.set(signature, requestId)
  return {id, change: {status, checkedBy, reason, version, token, requestId}}
}

// 한 건씩 처리한다. 통신 단절과 인증 오류는 뒤의 요청을 보내지 않는다.
export const runReviews = async (
  entries: Entry[],
  send: (entry: Entry) => Promise<void>,
  progress: (count: number) => void,
) => {
  const saved = new Set<string>()
  const conflicts = new Set<string>()
  const failures: string[] = []
  let processed = 0
  for (const entry of entries) {
    const {
      key,
      row: {id, sourceArticle},
    } = entry
    processed++
    try {
      await send(entry)
      saved.add(key)
    } catch (error) {
      const code = error instanceof ApiError ? error.status : undefined
      const conflict = code === 409
      const auth = code === 401 || code === 403
      const detail =
        error instanceof Error ? error.message : '연결을 확인하세요.'
      const hint = auth
        ? '검수 키를 확인하세요.'
        : conflict
          ? '최신 원문을 다시 대조하세요.'
          : detail
      failures.push(`${sourceArticle} · 규칙 ${id} — ${hint}`)
      if (conflict) conflicts.add(key)
      const stop = auth || !code || code >= 500 || code === 429
      if (stop) break
    }
    progress(processed)
  }
  return {saved, conflicts, failures, remaining: entries.length - processed}
}
