import type {RuleRow} from '@archi/types'

/** 적용 대상을 한 줄씩 적는다. 비어 있으면 가리지 않는다는 뜻이라 그렇게 적는다. */
export const targetLines = (row: RuleRow): {label: string; text: string}[] => {
  const {uses, excludedUses, zones, excludedZones, conditions} = row
  return [
    {label: '용도', text: uses.join(', ') || '모든 용도'},
    {label: '제외 용도', text: excludedUses.join(', ')},
    {label: '용도지역', text: zones.join(', ')},
    {label: '제외 지역', text: excludedZones.join(', ')},
    {label: '조건', text: conditions.join('\n')},
  ].filter(({text}) => text !== '')
}
