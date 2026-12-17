/**
 * 법령 별표의 글자 그림 표는 옛 EUC-KR 기준(영문·숫자 1칸, 그 밖의 문자 모두 2칸)으로 칸을 맞췄다.
 * D2Coding은 한글·전각 문자만 2칸이고 상자 문자(─ ┃ ┼)·※·○·· 같은 기호는 1칸이라, 이 기호들을 2칸으로 넓혀 그려야 줄이 맞는다.
 */

/** 글자 그림 표인지 가리는 상자 문자(U+2500–U+257F). */
const BOX_DRAWING = /[─-╿]/

/** D2Coding에서 원래 2칸으로 그려지는 문자 범위. */
const WIDE_RANGES: [number, number][] = [
  [0x1100, 0x11ff], // 한글 자모
  [0x2460, 0x24ff], // ① 같은 원·괄호 숫자
  [0x2e80, 0x9fff], // 「」 같은 CJK 기호, 한글 호환 자모, ㎡ 같은 단위, 한자
  [0xac00, 0xd7a3], // 한글 음절
  [0xf900, 0xfaff], // 한자 호환
  [0xfe30, 0xfe4f], // CJK 호환 꼴
  [0xff00, 0xffef], // 전각 문자
]

export type LawTextPart =
  /** 그대로 그리는 글자 */
  | {kind: 'text'; text: string}
  /** 이어진 상자 문자. 가로로 두 배 늘려 2칸씩 차지하게 그린다. */
  | {kind: 'box'; text: string}
  /** 1칸으로 그려지는 기호 한 글자. 2칸 가운데에 놓는다. */
  | {kind: 'narrow'; text: string}

/** 상자 문자가 들어 있어 고정폭으로 그려야 하는 글자 그림 표인지 본다. */
export const isTextTable = (text: string): boolean => {
  return BOX_DRAWING.test(text)
}

const charKind = (char: string): LawTextPart['kind'] => {
  const code = char.codePointAt(0)!
  if (code < 0x80) return 'text'
  if (BOX_DRAWING.test(char)) return 'box'
  return WIDE_RANGES.some(([from, to]) => code >= from && code <= to) ? 'text' : 'narrow'
}

/** 글자 그림 표를 그리는 방식이 같은 조각으로 나눈다. 같은 종류의 글자가 이어지면 한 조각으로 묶는다(narrow는 한 글자씩). */
export const splitLawText = (text: string): LawTextPart[] => {
  const parts: LawTextPart[] = []
  for (const char of text) {
    const kind = charKind(char)
    const last = parts.at(-1)
    if (last && last.kind === kind && kind !== 'narrow') last.text += char
    else parts.push({kind, text: char})
  }
  return parts
}
