const toKey = (path: string): string =>
  path.replace(/\s+/g, '').replace(/(별표\d+)-(\d+)$/, '$1의$2')

/**
 * 같은 별표 번호인지 본다. 조례는 같은 별표를 제목에는 '별표 1-2', 조문에는 "별표 1의 2"로 적기도 한다(나주시·파주시).
 * 저장한 자리는 별표 제목의 표기를 그대로 두고, 조문에 적힌 번호로 찾을 때만 맞춘다.
 */
export const isSameAnnexNumber = (a: string, b: string): boolean =>
  toKey(a) === toKey(b)
