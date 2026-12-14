/** 처음 나온 순서를 지키며 중복을 뺀다. */
export function uniq<T>(values: T[]): T[] {
  return [...new Set(values)]
}

/** 브이월드가 문자열로 보내는 숫자를 천 단위 쉼표로 적는다. 숫자가 아니면 그대로 둔다. */
export function formatNumber(value: string, unit = ''): string {
  if (!value) return '-'
  const number = Number(value)
  if (Number.isNaN(number)) return value
  return `${number.toLocaleString('ko-KR')}${unit}`
}

/** 비어 있는 값은 '-'로 적는다. */
export function orDash(value: string | null | undefined): string {
  return value || '-'
}
