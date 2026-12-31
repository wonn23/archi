import type {RuleRow, RuleSetSummary} from '@archi/types'
import {groupBy, uniq} from 'lodash'
import {filterRuleSets, type RuleSetFilters} from './ruleSetFilters'

export interface SourceGroup {
  key: string
  title: string
  jurisdiction: string
  parts: RuleSetSummary[]
  unresolved: boolean
}

// 근거 목록에는 다른 법에서 인용한 조문도 있다. 각 규칙의 대표 원문에만 건수를 배분한다.
export const groupSources = (sets: RuleSetSummary[], rows: RuleRow[]) => {
  const bySet = groupBy(rows, 'ruleSetId')
  const groups = new Map<string, SourceGroup>()
  const add = (set: RuleSetSummary, title: string, unresolved = false) => {
    const {jurisdiction, id} = set
    const key = JSON.stringify([jurisdiction, title, unresolved ? id : null])
    const group = groups.get(key) ?? {
      key,
      title,
      jurisdiction,
      parts: [] as RuleSetSummary[],
      unresolved,
    }
    group.parts.push(set)
    groups.set(key, group)
  }
  for (const set of sets) {
    const {id, sourceTitles, ruleCount, reviewCounts} = set
    const titles = uniq(sourceTitles.filter(Boolean))
    const single = titles.length === 1
    if (single) {
      add(set, titles[0])
      continue
    }
    const rules = bySet[id] ?? []
    const incomplete =
      !rules.length ||
      rules.length !== ruleCount ||
      rules.some(
        (row) =>
          !titles.includes(row.sourceTitle) || (reviewCounts && !row.review),
      )
    if (incomplete) {
      add(set, titles.join(' · ') || '근거 미등록', true)
      continue
    }
    for (const [title, items] of Object.entries(
      groupBy(rules, 'sourceTitle'),
    )) {
      const counts = reviewCounts && {
        초안: 0,
        확인: 0,
        수정필요: 0,
        판단보류: 0,
        재검토필요: 0,
        폐기: 0,
      }
      for (const {review} of items)
        if (counts && review) counts[review.status]++
      add({...set, ruleCount: items.length, reviewCounts: counts}, title)
    }
  }
  return [...groups.values()].sort(
    (a, b) =>
      a.jurisdiction.localeCompare(b.jurisdiction, 'ko') ||
      a.title.localeCompare(b.title, 'ko'),
  )
}

export const filterSources = (
  groups: SourceGroup[],
  filters: RuleSetFilters,
  search: string,
) => {
  const term = search.replace(/\s/g, '')
  return groups.filter(
    ({title, parts}) =>
      title.replace(/\s/g, '').includes(term) &&
      filterRuleSets(parts, filters).length > 0,
  )
}
