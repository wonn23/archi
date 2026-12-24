/** 앞말의 받침에 맞는 조사를 붙인다. */
const RIEUL = 8

/** 마지막 글자의 받침 번호. 받침이 없으면 0, 한글이 아니면 null */
const finalConsonant = (word: string): number | null => {
  const code = (word.at(-1) ?? '').charCodeAt(0) - 0xac00
  return code >= 0 && code <= 11171 ? code % 28 : null
}

/** 예: '판매시설은', '아파트는' */
export const withTopic = (word: string): string =>
  `${word}${finalConsonant(word) ? '은' : '는'}`

/** 예: '판매시설로', '공동주택으로' */
export const withDirection = (word: string): string => {
  const final = finalConsonant(word)
  return `${word}${final && final !== RIEUL ? '으로' : '로'}`
}
