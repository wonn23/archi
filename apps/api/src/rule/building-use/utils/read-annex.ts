/** 기준일에 시행 중인 별표를 용도별 규칙으로 읽는다. 해석을 확인하지 못한 글은 재확인 대상으로 남긴다. */
import {
  HEADER_RULES,
  ITEM_RULES,
  KNOWN_REMARKS,
  type HeaderRule,
  type ItemRule,
  type ItemRulePart,
} from '@/rule/building-use/constants/annex-rules'
import {
  mentionedClasses,
  normalizeText,
  splitAnnex,
  wholeClassOf,
  type AnnexItem,
  type UseClass,
} from './annex'

/** 시행령이 직접 정했는지, 조례에 맡겼는지 */
export type AnnexTier = '시행령' | '조례'

export interface ReadItem extends AnnexItem {
  tier: AnnexTier
  header: HeaderRule
  parts: ItemRulePart[]
}

export interface ReadAnnex {
  /** 건축할 수 있는 건축물을 적은 별표면 true, 건축할 수 없는 건축물을 적은 별표면 false */
  isAllowList: boolean
  items: ReadItem[]
  headers: HeaderRule[]
  /** 해석을 확인하지 못한 목. classes가 비면 모든 용도에 영향을 줄 수 있다 */
  unread: (AnnexItem & {classes: string[]})[]
}

const byText = <T extends {text: string}>(rules: readonly T[]) =>
  new Map(rules.map((rule) => [rule.text, rule]))

const HEADERS = byText(HEADER_RULES)
const ITEMS = byText(ITEM_RULES)
const REMARKS = new Set(KNOWN_REMARKS)

const readItem = (
  text: string,
  classes: readonly UseClass[],
): ItemRule | null => {
  const known = ITEMS.get(normalizeText(text))
  if (known) return known
  const whole = wholeClassOf(text, classes)
  return whole === null ? null : {text, parts: [{uses: [whole]}]}
}

export const readAnnex = (
  text: string,
  isAllowList: boolean,
  classes: readonly UseClass[],
): ReadAnnex => {
  const result: ReadAnnex = {isAllowList, items: [], headers: [], unread: []}
  const sections = splitAnnex(text)
  // 호는 시행령이 정한 것과 조례에 맡긴 것 둘뿐이다. 달라졌으면 별표의 틀이 바뀐 것이다.
  const isKnownShape =
    sections
      .map(({number}) => number)
      .filter((number) => number > 0)
      .join() === '1,2'
  if (!isKnownShape) {
    result.unread.push({position: '별표 전체', text: '', classes: []})
    return result
  }
  for (const {number, header, items} of sections) {
    const key = normalizeText(header)
    if (number === 0) {
      if (!REMARKS.has(key)) {
        result.unread.push({position: '비고', text: header, classes: []})
      }
      continue
    }
    const headerRule = HEADERS.get(key)
    const tier: AnnexTier = number === 1 ? '시행령' : '조례'
    const isExpected =
      headerRule &&
      /조례[가로]정하는바에/.test(key) === (tier === '조례') &&
      key.includes(isAllowList ? '건축할수있는건축물' : '건축할수없는건축물')
    if (!isExpected) {
      result.unread.push({
        position: `제${number}호 머리글`,
        text: header,
        classes: [],
      })
      continue
    }
    result.headers.push(headerRule)
    for (const item of items) {
      const rule = readItem(item.text, classes)
      if (rule) {
        result.items.push({
          ...item,
          tier,
          header: headerRule,
          parts: rule.parts,
        })
      } else if (!/^삭제/.test(normalizeText(item.text))) {
        result.unread.push({...item, classes: mentionedClasses(item.text)})
      }
    }
  }
  return result
}
