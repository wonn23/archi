/** 건축조례 조문 시드와 DB에 있는 행을 견주어 넣을 것·고칠 것·닫을 것을 정한다. DB에 의존하지 않는다. */
import {isEqual, pick} from 'lodash'
import type {BuildingOrdinanceClauseSeed} from './building-ordinances/clause'

export type StoredClause = Omit<BuildingOrdinanceClauseSeed, 'extractedBy'> & {
  id: string
}

type Versioned = Pick<
  BuildingOrdinanceClauseSeed,
  | 'jurisdiction'
  | 'officialId'
  | 'effectiveFrom'
  | 'article'
  | 'metric'
  | 'kind'
>

const CONTENT = [
  'ordinanceTitle',
  'promulgationNo',
  'delegatedBy',
  'citesRepealedProvision',
  'scope',
  'condition',
  'effect',
  'obligation',
  'sourceText',
  'sourceUrl',
  'note',
] as const

export type ClauseContent = Pick<
  BuildingOrdinanceClauseSeed,
  (typeof CONTENT)[number]
>

const keyOf = (clause: Versioned) => {
  const {jurisdiction, officialId, effectiveFrom, article, metric, kind} =
    clause
  return [jurisdiction, officialId, effectiveFrom, article, metric, kind].join(
    '|',
  )
}

/** 같은 지자체의 같은 조례(버전 무관) */
const ordinanceOf = (
  clause: Pick<BuildingOrdinanceClauseSeed, 'jurisdiction' | 'ordinanceTitle'>,
) => `${clause.jurisdiction}|${clause.ordinanceTitle.replace(/\s/g, '')}`

/** YYYY-MM-DD의 전날 */
export const dayBefore = (date: string) => {
  const day = new Date(`${date}T00:00:00Z`)
  day.setUTCDate(day.getUTCDate() - 1)
  return day.toISOString().slice(0, 10)
}

/**
 * - 넣기: 유니크 키가 같은 행이 없는 시드
 * - 고치기: 행이 아직 초안이고 내용이 시드와 다른 것. 사람이 대조·승인·폐기한 행은 건드리지 않는다
 * - 닫기: 같은 조례의 새 버전이 시드에 있는데 종료일이 비어 있는 옛 버전 행
 */
export const planClauseSeed = (
  seeds: readonly BuildingOrdinanceClauseSeed[],
  stored: readonly StoredClause[],
) => {
  const byKey = new Map(stored.map((clause) => [keyOf(clause), clause]))
  const latest = new Map<string, string>()
  for (const seed of seeds) {
    const ordinance = ordinanceOf(seed)
    const {effectiveFrom} = seed
    if (effectiveFrom > (latest.get(ordinance) ?? ''))
      latest.set(ordinance, effectiveFrom)
  }
  return {
    inserts: seeds.filter((seed) => !byKey.has(keyOf(seed))),
    updates: seeds.flatMap((seed) => {
      const row = byKey.get(keyOf(seed))
      const content: ClauseContent = pick(seed, CONTENT)
      return row?.verificationStatus === '초안' &&
        !isEqual(content, pick(row, CONTENT))
        ? [{id: row.id, content}]
        : []
    }),
    closes: stored.flatMap((row) => {
      const next = latest.get(ordinanceOf(row))
      return next && row.effectiveTo === null && row.effectiveFrom < next
        ? [{id: row.id, effectiveTo: dayBefore(next)}]
        : []
    }),
  }
}
