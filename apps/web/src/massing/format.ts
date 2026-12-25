/** 시뮬레이션 화면의 숫자 표기. 반올림은 표시할 때만 한다. */
const text = (value: number, digits: number): string =>
  value.toLocaleString('ko-KR', {maximumFractionDigits: digits})

export const areaText = (value: number): string => `${text(value, 2)}㎡`
export const metersText = (value: number, digits = 2): string =>
  `${text(value, digits)}m`
export const percentText = (value: number): string => `${text(value, 2)}%`
