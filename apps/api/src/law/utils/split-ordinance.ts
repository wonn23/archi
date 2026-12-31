import {
  findMarker,
  stripArticleHeader,
  toArticleNumber,
} from '@/common/utils/legal-blocks'
import type {
  OrdinanceAnnex,
  OrdinanceArticle,
} from '@/law-open-api/utils/ordinance-document'

// 자치법규의 조(줄글)와 별표 제목에서 조·항·호·목·별표의 자리를 읽는다

/** 조·항·호·목 하나. 글에는 아래 행의 글을 넣지 않는다 */
interface OrdinancePart {
  path: string
  text: string
}

// '①' → 1, '4의2.' → 4의2, '가.' → 가
const toNumber = (marker: string): string =>
  marker.normalize('NFKC').replace(/[.\s]/g, '')

const paragraphPath = (parent: string, marker: string) =>
  `${parent}제${toNumber(marker)}항`

const subparagraphPath = (parent: string, marker: string) => {
  const [no, branch] = toNumber(marker).split('의')
  return `${parent}제${no}호${branch ? `의${branch}` : ''}`
}

const itemPath = (parent: string, marker: string) =>
  `${parent}${toNumber(marker)}목`

const annexPath = (no: string, branch?: string): string =>
  `별표 ${Number(no)}${Number(branch) ? `의${Number(branch)}` : ''}`

const formPath = (no: string, branch?: string): string =>
  `별지 제${Number(no)}호${Number(branch) ? `의${Number(branch)}` : ''}서식`

const PATHS_BY_DEPTH = [paragraphPath, subparagraphPath, itemPath] as const

// 조 하나가 줄글로 오므로 줄 앞의 번호로 나눈다. 번호가 없는 줄과 목 아래의 번호('1)')는 앞 행에 이어 붙인다
export const toOrdinanceArticleDrafts = (
  article: OrdinanceArticle,
): OrdinancePart[] => {
  const {조문번호, 조제목 = '', 조내용 = ''} = article
  const path = toArticleNumber(조문번호.slice(0, 4), 조문번호.slice(4))
  const content = 조내용.trim()
  const body = stripArticleHeader(content, path, 조제목)
  const root: OrdinancePart = {
    path,
    text: content.slice(0, content.length - body.length).trim(),
  }
  const drafts = [root]
  // 지금 열려 있는 항·호·목. 항이 없는 조는 첫 자리가 빈다
  const open: (OrdinancePart | undefined)[] = []
  const lines = body.split('\n').flatMap(splitJoinedItems)
  for (const [index, line] of lines.entries()) {
    const found = findMarker(line)
    const depth = found?.depth ?? PATHS_BY_DEPTH.length
    const toPath = PATHS_BY_DEPTH[depth]
    if (!found || !toPath) {
      const last = drafts.at(-1)!
      // 제목 바로 뒤에 이어지는 본문은 원문의 띄어쓰기를 지킨다
      last.text =
        index === 0
          ? content.slice(0, content.length - body.length + line.length)
          : `${last.text}\n${line.trimEnd()}`
      continue
    }
    const parent = open.slice(0, depth).findLast(Boolean) ?? root
    const draft = {path: toPath(parent.path, found.marker), text: line.trim()}
    open.length = depth
    open[depth] = draft
    drafts.push(draft)
  }
  return drafts.map((draft) => ({...draft, text: draft.text.trim()}))
}

// 제목의 '[별표 12]', '별표_3_대지안의 공지', '[별표 1-2]'. '[별표 1~24]'처럼 여러 별표를 파일 하나로 묶기도 한다.
// '별표 1-2급지'처럼 뒤에 글이 붙으면 별표 번호가 아니다
const ANNEX_NUMBER =
  /(?:^[^가-힣]*|\[)별표[\s_]*제?(\d+)(?:\s*의\s*(\d+)|-(\d+)(?![\d가-힣]))?(\s*~\s*\d+)?/

// '[별지 제1호 서식]', '별지1. 서약서'
const FORM_NUMBER = /별지\s*(?:제\s*)?(\d+)(?:\s*호)?(?:\s*의\s*(\d+))?/

/**
 * 조례 별표의 종류와 path.
 * 별표구분이 대부분 '서식'으로 오고 별표번호는 붙은 순서일 뿐이라 제목의 번호를 먼저 쓴다.
 * 별표가 아닌 것은 모두 서식으로 보고, 제목에 번호가 없으면 붙은 순서로 구분한다.
 */
export const ordinanceAnnexKey = (
  annex: OrdinanceAnnex,
): {kind: '별표' | '서식'; path: string} => {
  const {별표번호, 별표가지번호, 별표구분, 별표제목 = ''} = annex
  const title = 별표제목.normalize('NFKC')
  const form = () => {
    const match = FORM_NUMBER.exec(title)
    const path = match
      ? formPath(match[1]!, match[2])
      : `서식 ${Number(별표번호)}`
    return {kind: '서식' as const, path}
  }
  if (/^[^가-힣]*별지/.test(title)) return form()
  const match = ANNEX_NUMBER.exec(title)
  if (match) {
    const [, no, branch, subNo, range = ''] = match
    const suffix = `${subNo ? `-${Number(subNo)}` : ''}${range.replace(/\s/g, '')}`
    const path = `${annexPath(no!, branch)}${suffix}`
    return {kind: '별표', path}
  }
  if (별표구분 === '별표') {
    return {kind: '별표', path: annexPath(별표번호, 별표가지번호)}
  }
  return /^[^가-힣]*별표/.test(title) ? {kind: '별표', path: '별표'} : form()
}

// 성주군 제54조처럼 같은 줄에 붙은 연속 호만 분리한다. 날짜·산식·인용 번호는 분리하지 않는다.
const splitJoinedItems = (line: string) => {
  const joined =
    /^(\s*19\.\s*계획관리지역\s*[:：].*?퍼센트 이하\.)\s+(20\.\s*농림지역\s*[:：]\s*\d+퍼센트 이하.*)$/.exec(
      line,
    )
  return joined ? [joined[1]!, joined[2]!] : [line]
}
