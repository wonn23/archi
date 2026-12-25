import {toComparableText} from '@/legal/document/utils/content-hash'

// 규칙이 수치를 확인한 버전의 조문을 찾는다. 하나라도 다르면 연결하지 않고 이유를 남긴다

export interface LinkableRule {
  effectiveFrom: string
  sourceArticle: string
  sourceText: string
}

export interface ProvisionSource {
  effectiveDate: string
  /** 본문을 저장한 버전인지 */
  hasContent: boolean
  provisions: ReadonlyMap<
    string,
    {
      id: string
      text: string
      /** 하위 행(목)의 글까지 원문 순서로 이은 글 */
      fullText: string
    }
  >
}

export type ProvisionMatch =
  {provisionId: string; reason: null} | {provisionId: null; reason: string}

const ANNEX = /별표 \d+(?:의\d+)?/

const failed = (reason: string): ProvisionMatch => ({provisionId: null, reason})

/** source는 규칙의 일련번호(시행령은 법령명과 시행일)로 찾은 버전. 없으면 null */
export const matchProvision = (
  rule: LinkableRule,
  source: ProvisionSource | null,
): ProvisionMatch => {
  const {effectiveFrom, sourceArticle, sourceText} = rule
  if (!source) return failed('버전 없음')
  const {effectiveDate, hasContent, provisions} = source
  if (effectiveDate !== effectiveFrom) {
    return failed(`시행일 다름(규칙 ${effectiveFrom}, 법제처 ${effectiveDate})`)
  }
  if (!hasContent) return failed('본문 저장 안 됨')

  // '제46조 별표 24제1호'처럼 별표가 근거인 규칙은 별표 전체가 한 행이다
  const annexPath = ANNEX.exec(sourceArticle)?.[0]
  const provision = provisions.get(annexPath ?? sourceArticle)
  if (!provision) return failed('조문 없음')

  const {id, text, fullText} = provision
  if (annexPath && !text) return failed('별표가 파일로만 있어 원문 확인 불가')
  const expected = toComparableText(sourceText)
  if (!expected) return failed('원문 다름')
  const row = /별표 (?:24 제1호 연번 (\d+)|(?:27|28)제(\d+)호)$/.exec(
    sourceArticle,
  )
  if (row) {
    const no = row[1] ?? row[2]
    const matched =
      expected.startsWith(no + '.') &&
      text.split('\n').some((line) => toComparableText(line) === expected)
    return matched ? {provisionId: id, reason: null} : failed('원문 다름')
  }
  // 호에 딸린 목까지 원문으로 적은 규칙은 목까지 이은 글과 비교한다
  const isSame = annexPath
    ? toComparableText(text).includes(expected)
    : [text, fullText].some((actual) => toComparableText(actual) === expected)
  return isSame ? {provisionId: id, reason: null} : failed('원문 다름')
}
