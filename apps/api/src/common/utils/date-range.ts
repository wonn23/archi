// 시작일·종료일("20260101", "20261231")을 법제처 범위 값 "20260101~20261231"로 묶는다. 한쪽이라도 없으면 쓰지 않는다
export const toDateRange = (from?: string, to?: string) =>
  from && to ? `${from}~${to}` : undefined
