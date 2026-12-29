import type {RuleRow} from '@archi/types'

export type RuleField =
  'jurisdiction' | 'uses' | 'zones' | 'category' | 'verificationStatus'

export type RuleRowFilters = Partial<Record<RuleField, string[]>> & {
  /** 근거 조문이 규칙을 만들 때와 달라진 것만 */
  onlyRevised?: boolean
}

export const fieldValues = (row: RuleRow, field: RuleField): string[] =>
  [row[field]].flat()

/** 같은 항목에서 고른 값은 하나라도 맞으면 되고, 다른 항목은 모두 맞아야 한다. */
export const filterRuleRows = (
  rows: RuleRow[],
  filters: RuleRowFilters,
): RuleRow[] => {
  const {onlyRevised, ...selected} = filters
  const active = Object.entries(selected).filter(([, values]) => values.length)
  return rows.filter((row) => {
    if (onlyRevised && row.revisionNote === null) return false
    return active.every(([field, values]) =>
      fieldValues(row, field as RuleField).some((value) =>
        values.includes(value),
      ),
    )
  })
}
