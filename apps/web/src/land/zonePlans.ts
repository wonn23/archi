import type {ZonePlanInput} from '@archi/types'

export type ZoneField = 'buildingArea' | 'floorAreaForFar'
export type ZoneInputs = Record<string, Partial<Record<ZoneField, string>>>

// 미입력과 0을 구분하고, 잘못 입력한 문자열은 직전 값으로 대체하지 않는다.
export const zoneValue = (text?: string) => {
  const value = text?.trim()
  if (!value || !/^\d{1,9}(?:\.\d{0,4})?$/.test(value)) return undefined
  return value.replace(/\.$/, '')
}

export const zoneRequest = (inputs: ZoneInputs, gross?: number | null) => {
  const rows: ZonePlanInput[] = Object.entries(inputs).map(
    ([name, values]) => ({
      name,
      buildingArea: zoneValue(values.buildingArea),
      floorAreaForFar: zoneValue(values.floorAreaForFar),
    }),
  )
  const sum = rows.reduce(
    (total, row) =>
      total + Math.round(Number(row.floorAreaForFar ?? 0) * 10000),
    0,
  )
  const exceeds = gross != null && sum > Math.round(gross * 10000)
  if (exceeds) for (const row of rows) delete row.floorAreaForFar
  return {exceeds, json: rows.length ? JSON.stringify(rows) : undefined}
}

export const zoneTotal = (
  names: string[],
  inputs: ZoneInputs,
  key: ZoneField,
) => {
  let sum = 0
  for (const name of names) {
    const value = zoneValue(inputs[name]?.[key])
    if (value == null) return null
    sum += Math.round(Number(value) * 10000)
  }
  return sum / 10000
}
