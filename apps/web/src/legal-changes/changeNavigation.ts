import type {LegalChange} from '@archi/types'
import {partition} from 'lodash'
import {ADMIN_TOOLS} from '@/admin/adminRoutes'
import {needsRuleReview} from './legalCheckStatus'

export const PAGE_SIZE = 20
export const changeListPath = ADMIN_TOOLS.changes.to
export const positionKey = (key: string) => 'change-list:' + key
const normalize = (value: string) => value.replace(/\s/g, '').toLowerCase()

export const matchingChanges = (
  changes: LegalChange[],
  params: URLSearchParams,
) => {
  const keyword = normalize(params.get('q') ?? '')
  const filtered = keyword
    ? changes.filter(
        ({documentName, localGovernmentName}) =>
          normalize(documentName).includes(keyword) ||
          normalize(localGovernmentName ?? '').includes(keyword),
      )
    : changes
  const [reviews, others] = partition(filtered, needsRuleReview)
  return params.get('review') === '1' ? reviews : [...reviews, ...others]
}
export const pageOf = (index: number) => Math.floor(index / PAGE_SIZE) + 1

export const listParams = (params: URLSearchParams, page: number) => {
  const next = new URLSearchParams(params)
  next.delete('article')
  if (page > 1) next.set('page', String(page))
  else next.delete('page')
  return next
}
export const changePath = (
  id: string,
  params: URLSearchParams,
  page: number,
) => ({
  pathname: changeListPath + '/' + encodeURIComponent(id),
  search: listParams(params, page).toString(),
})
