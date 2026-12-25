/** 별표 글을 호와 목으로 나누고, 법제처 표기 차이를 지워 비교한다. */
import {toComparableText} from '@/legal/document/utils/content-hash'

export interface AnnexItem {
  /** 별표 안의 위치(예: '제1호가목') */
  position: string
  /** 목의 원문. 앞의 '가. '는 뺀다 */
  text: string
}

export interface AnnexSection {
  number: number
  /** 호의 머리글(예: '건축할 수 있는 건축물(4층 이하의 건축물에 한한다…)') */
  header: string
  items: AnnexItem[]
}

/** 건축법 시행령 별표 1의 호 하나(용도 분류) */
export interface UseClass {
  /** 예: '3', '23의2' */
  number: string
  /** 예: '제1종 근린생활시설' */
  name: string
  text: string
}

const ITEM_LETTERS = [
  ...'가나다라마바사아자차카타파하거너더러머버서어저처커터퍼허',
]

/**
 * 비교용 글. 공백과 개정 표시를 빼고 가운뎃점을 하나로 맞춘다.
 * 법제처 별표에는 가운뎃점이 물음표로 깨진 곳(취급소?판매소)이 있어 물음표도 가운뎃점으로 본다.
 */
export const normalizeText = (text: string): string =>
  toComparableText(text).replace(/[·・･‧?]/g, 'ㆍ')

const tidy = (lines: string[]): string =>
  lines
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n')

/** 줄머리의 번호가 차례에 맞을 때만 새 항목으로 본다. 줄이 바뀌며 '다. 다만'으로 시작하는 글을 목으로 읽지 않기 위함이다. */
const isNextLetter = (letter: string, previous: string | null): boolean => {
  const [base = '', branch] = letter.split('의')
  const [previousBase = '', previousBranch] = (previous ?? '').split('의')
  if (branch)
    return (
      base === previousBase &&
      Number(branch) === Number(previousBranch ?? 1) + 1
    )
  return ITEM_LETTERS.indexOf(base) === ITEM_LETTERS.indexOf(previousBase) + 1
}

/** 용도지역별 별표(별표 2~22)를 호와 목으로 나눈다. 비고는 number 0인 호로 둔다. */
export const splitAnnex = (text: string): AnnexSection[] => {
  const sections: {
    number: number
    header: string[]
    items: {letter: string; lines: string[]}[]
  }[] = []
  for (const line of text.split('\n')) {
    const current = sections.at(-1)
    const section = /^\s*(\d+)\.\s*(.*)$/.exec(line)
    if (section && Number(section[1]) === (current?.number ?? 0) + 1) {
      sections.push({
        number: Number(section[1]),
        header: [section[2]!],
        items: [],
      })
      continue
    }
    if (/^\s*비\s*고\s*$/.test(line)) {
      sections.push({number: 0, header: [], items: []})
      continue
    }
    if (!current) continue
    const item = /^\s*([가-힣](?:의\d+)?)\.\s*(.*)$/.exec(line)
    const last = current.items.at(-1)
    if (
      item &&
      current.number > 0 &&
      isNextLetter(item[1]!, last?.letter ?? null)
    ) {
      current.items.push({letter: item[1]!, lines: [item[2]!]})
    } else {
      ;(last?.lines ?? current.header).push(line)
    }
  }
  return sections.map(({number, header, items}) => ({
    number,
    header: tidy(header),
    items: items.map(({letter, lines}) => ({
      position: `제${number}호${letter.replace(/^(.)/, '$1목')}`,
      text: tidy(lines),
    })),
  }))
}

/** 건축법 시행령 별표 1을 호로 나눈다. 비고는 number가 '비고'인 행으로 둔다. */
export const splitUseClasses = (text: string): UseClass[] => {
  const classes: {number: string; lines: string[]}[] = []
  for (const line of text.split('\n')) {
    const current = classes.at(-1)
    if (current?.number === '비고') {
      current.lines.push(line)
      continue
    }
    if (/^\s*비\s*고\s*$/.test(line)) {
      classes.push({number: '비고', lines: []})
      continue
    }
    const match = /^\s*(\d+)(?:의(\d+))?\.\s*(.*)$/.exec(line)
    const [base = 0, branch] = (current?.number ?? '0').split('의').map(Number)
    const isNext =
      match &&
      (match[2]
        ? Number(match[1]) === base && Number(match[2]) === (branch ?? 1) + 1
        : Number(match[1]) === base + 1)
    if (isNext) {
      const number = match[2] ? `${match[1]}의${match[2]}` : match[1]!
      classes.push({number, lines: [match[3]!]})
    } else {
      current?.lines.push(line)
    }
  }
  return classes.map(({number, lines}) => ({
    number,
    name: (lines[0] ?? '').split(/[[(.]/)[0]!.trim(),
    text: tidy(lines),
  }))
}

const compactName = (name: string): string =>
  normalizeText(name).replaceAll('ㆍ', '')

/**
 * '「건축법 시행령」 별표 1 제11호의 노유자시설'처럼 호 전체를 단서 없이 가리키는 목이면 그 호의 번호.
 * 이름이 기준일의 별표 1과 다르거나 다른 말이 붙어 있으면 null이다.
 */
export const wholeClassOf = (
  itemText: string,
  classes: readonly UseClass[],
): string | null => {
  const match = /^「건축법시행령」별표1제(\d+)호(?:의(\d+))?의(.+)$/.exec(
    normalizeText(itemText),
  )
  if (!match) return null
  const number = match[2] ? `${match[1]}의${match[2]}` : match[1]!
  const found = classes.find((item) => item.number === number)
  return found && compactName(found.name) === compactName(match[3]!)
    ? number
    : null
}

/** 목이 가리키는 건축법 시행령 별표 1의 호 번호들. 하나도 찾지 못하면 빈 배열 */
export const mentionedClasses = (itemText: string): string[] =>
  [
    ...normalizeText(itemText).matchAll(
      /(?:「건축법시행령」별표1?|같은표)제(\d+)호(?:의(\d+))?/g,
    ),
  ].map((match) => (match[2] ? `${match[1]}의${match[2]}` : match[1]!))
