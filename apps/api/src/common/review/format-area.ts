/** 면적을 화면에 적는 형식. */
import Decimal from 'decimal.js'

/** 10진 문자열에 천 단위 쉼표를 붙인다. 자릿수는 바꾸지 않는다. */
export const withCommas = (value: string): string => {
  const [integer = '', fraction] = value.split('.')
  const grouped = integer.replace(/\B(?=(\d{3})+$)/g, ',')
  return fraction === undefined ? grouped : `${grouped}.${fraction}`
}

export const sqm = (value: string): string => `${withCommas(value)}㎡`

/** 규칙은 '초과'와 '이하'를 0.01㎡ 큰 값으로 적으므로 원문의 말로 되돌린다. */
export const areaLimitText = (
  area: string,
  whole: string,
  stepped: string,
): string => {
  const limit = new Decimal(area)
  return limit.isInteger()
    ? `${sqm(limit.toFixed())} ${whole}`
    : `${sqm(limit.floor().toFixed())} ${stepped}`
}
