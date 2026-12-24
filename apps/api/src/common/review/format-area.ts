/** 면적을 화면에 적는 형식. */

/** 10진 문자열에 천 단위 쉼표를 붙인다. 자릿수는 바꾸지 않는다. */
export const withCommas = (value: string): string => {
  const [integer = '', fraction] = value.split('.')
  const grouped = integer.replace(/\B(?=(\d{3})+$)/g, ',')
  return fraction === undefined ? grouped : `${grouped}.${fraction}`
}

export const sqm = (value: string): string => `${withCommas(value)}㎡`
