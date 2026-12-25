/** 세 칸 중 가장 긴 값에 맞춰 수치와 단위를 같은 크기로 표시한다. */
export const metricGridClass = (values: string[]) => {
  const length = Math.max(...values.map((value) => value.length))
  if (length > 6) return 'metric-grid metric-grid-long'
  if (length > 4) return 'metric-grid metric-grid-medium'
  return 'metric-grid'
}
