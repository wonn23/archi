/** api가 주는 10진 문자열(실제값)을 화면에 적을 자릿수로 반올림하고 천 단위 쉼표를 붙인다. */
export const roundNumber = (value: string, digits = 2): string =>
  Number(value).toLocaleString('ko-KR', {maximumFractionDigits: digits})
