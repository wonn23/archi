import {
  findMarker,
  stripArticleHeader,
  toArticleNumber,
  toList,
  toSupplement,
  toText,
} from '@/common/utils/legal-blocks'
import {
  type LawAnnex,
  type LawArticle,
  type LawBody,
  toLawAnnexFiles,
} from '@/legal/law-open-api/utils/law-document'
import {
  type OrdinanceAnnex,
  type OrdinanceArticle,
  type OrdinanceBody,
  splitSupplements,
  toOrdinanceAnnexFiles,
} from '@/legal/law-open-api/utils/ordinance-document'
import {verifiedAnnexText} from './verified-ordinance-annexes'
import {groupBy, uniq} from 'lodash'
import {toContentHash} from '@/legal/document/utils/content-hash'
import type {
  Provision,
  ProvisionKind,
  ProvisionSplit,
} from '@/legal/document/utils/provision'

// 법제처 본문(법령·자치법규)을 장·절·조·항·호·목·별표·서식·부칙 행으로 나눈다

type Draft = Omit<Provision, 'contentHash' | 'isDeleted'>

// "삭제 <2009.8.5>"처럼 번호와 제목을 떼면 삭제 표시만 남는 글
const DELETED = /^삭\s*제\s*(?:[<[(〈〔＜［][^<>[\]()]*[>\])〉〕＞］]\s*)*\.?$/

// '제1장 총칙', '제1절의2 공간재구조화계획'. 전각 숫자로도 온다
const HEADING = /^제\s*(\d+)\s*(장|절)(?:\s*의\s*(\d+))?/

const isDeletedText = ({kind, path, title, text}: Draft): boolean => {
  if (kind === '별표' || kind === '서식' || kind === '부칙') return false
  if (kind === '장' || kind === '절') {
    return DELETED.test(text.trim().replace(HEADING, '').trim())
  }
  if (kind === '조') {
    return DELETED.test(stripArticleHeader(text, path, title ?? '').trim())
  }
  const marker = findMarker(text)?.marker ?? ''
  return DELETED.test(text.trim().slice(marker.length).trim())
}

const toProvision = (draft: Draft): Provision => ({
  ...draft,
  contentHash: toContentHash(draft.text),
  isDeleted: isDeletedText(draft),
})

const joinTexts = (texts: string[]): string =>
  texts.filter((text) => text.trim()).join('\n')

const draftOf = (
  kind: ProvisionKind,
  path: string,
  parentPath: string | null,
  text: string,
): Draft => ({
  kind,
  path,
  parentPath,
  title: null,
  text,
  files: null,
})

/**
 * 경로가 겹치는 조는 나누지 않고 조 한 행에 전체 글을 넣는다. 억지로 번호를 붙이면 다른 조문을 가리킬 수 있기 때문이다.
 * drafts의 첫 행은 조 자신이고, 같은 조 번호가 두 번 오면 그 행들도 함께 들어 있다.
 */
const collapseIfDuplicated = (drafts: Draft[]): Draft[] => {
  const [first] = drafts
  if (!first || uniq(drafts.map(({path}) => path)).length === drafts.length) {
    return drafts
  }
  const files = drafts.flatMap((draft) => draft.files ?? [])
  return [
    {
      ...first,
      text: joinTexts(drafts.map(({text}) => text)),
      files: first.files && files,
    },
  ]
}

const toSplit = (units: Draft[][]): ProvisionSplit => {
  // 같은 번호의 조·별표가 두 번 오면 첫 자리에 모은다
  const groups = Object.values(
    groupBy(units, ([first]) => `${first?.kind}|${first?.path}`),
  ).map((group) => group.flat())
  const collapsed = groups.map(collapseIfDuplicated)
  return {
    provisions: collapsed.flat().map(toProvision),
    unsplitPaths: groups.flatMap((drafts, index) =>
      drafts.length === collapsed[index]!.length ? [] : [drafts[0]!.path],
    ),
  }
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

/**
 * 장·절 제목 하나. 절의 path에는 앞에 나온 장을 붙인다(제4장제1절). 장·절이 아니면(제목 개정 표시 등) null.
 * 조의 상위 행으로는 쓰지 않는다. 장 제목이 바뀐 것을 그 아래 조문이 바뀐 것으로 보지 않기 위함이다.
 */
const createHeadingReader = () => {
  let chapter: string | null = null
  return (text: string): Draft | null => {
    const match = HEADING.exec(text.trim().normalize('NFKC'))
    if (!match) return null
    const [, no, unit, branch] = match
    const own = `제${Number(no)}${unit}${branch ? `의${Number(branch)}` : ''}`
    if (unit === '장') {
      chapter = own
      return draftOf('장', own, null, text.trim())
    }
    return draftOf('절', `${chapter ?? ''}${own}`, chapter, text.trim())
  }
}

const toLawArticleDrafts = (article: LawArticle): Draft[] => {
  const {조문번호, 조문가지번호, 조문제목, 조문내용, 항} = article
  const path = toArticleNumber(조문번호, 조문가지번호)
  const root: Draft = {
    ...draftOf('조', path, null, toText(조문내용).trim()),
    title: 조문제목?.trim() || null,
  }
  const drafts = [root]
  for (const paragraph of toList(항)) {
    const {항번호, 항내용, 호} = paragraph
    const text = toText(항내용).trim()
    // 항 없이 호만 있는 조는 항번호가 없는 객체로 온다
    const parent = 항번호?.trim() ? paragraphPath(path, 항번호) : path
    if (parent !== path) drafts.push(draftOf('항', parent, path, text))
    else root.text = joinTexts([root.text, text])
    for (const {호번호 = '', 호내용, 목} of toList(호)) {
      const subparagraph = subparagraphPath(parent, 호번호)
      drafts.push(
        draftOf('호', subparagraph, parent, toText(호내용).trim()),
        ...toList(목).map(({목번호 = '', 목내용}) =>
          draftOf(
            '목',
            itemPath(subparagraph, 목번호),
            subparagraph,
            toText(목내용).trim(),
          ),
        ),
      )
    }
  }
  return drafts
}

const annexPath = (no: string, branch?: string): string =>
  `별표 ${Number(no)}${Number(branch) ? `의${Number(branch)}` : ''}`

const formPath = (no: string, branch?: string): string =>
  `별지 제${Number(no)}호${Number(branch) ? `의${Number(branch)}` : ''}서식`

// 별표와 별지 서식. 그 밖의 구분은 원본 응답에만 남긴다
const toLawAnnexDraft = (annex: LawAnnex): Draft | null => {
  const {별표구분, 별표번호, 별표가지번호, 별표제목, 별표내용} = annex
  if (별표구분 !== '별표' && 별표구분 !== '서식') return null
  const toPath = 별표구분 === '별표' ? annexPath : formPath
  return {
    ...draftOf(
      별표구분,
      toPath(별표번호, 별표가지번호),
      null,
      toText(별표내용).trim(),
    ),
    title: 별표제목?.trim() || null,
    files: toLawAnnexFiles(annex),
  }
}

/** 부칙마다 한 행. 오래된 것부터 온다. 번호를 붙이는 방법이 제각각이라 순서로 path를 정하고 머리글은 title에 둔다 */
const toSupplementDrafts = (texts: string[]): Draft[] =>
  texts.filter(Boolean).map((text, index) => ({
    ...draftOf('부칙', `부칙 ${index + 1}`, null, text),
    title: toSupplement('', text).title,
  }))

const toUnits = (drafts: (Draft | null)[]): Draft[][] =>
  drafts.flatMap((draft) => (draft ? [[draft]] : []))

/** 법령 본문. 법제처가 나눠 준 항·호·목을 그대로 행으로 바꾼다. */
export const toLawProvisions = (body: LawBody): ProvisionSplit => {
  const readHeading = createHeadingReader()
  return toSplit([
    ...toList(body.조문?.조문단위).flatMap((article) => {
      if (article.조문여부 === '조문') return [toLawArticleDrafts(article)]
      const heading = readHeading(toText(article.조문내용))
      return heading ? [[heading]] : []
    }),
    ...toUnits(toList(body.별표?.별표단위).map(toLawAnnexDraft)),
    ...toUnits(
      toSupplementDrafts(
        toList(body.부칙?.부칙단위).map(({부칙내용}) =>
          toText(부칙내용).trim(),
        ),
      ),
    ),
  ])
}

const KINDS_BY_DEPTH = ['항', '호', '목'] as const
const PATHS_BY_DEPTH = [paragraphPath, subparagraphPath, itemPath] as const

// 조 하나가 줄글로 오므로 줄 앞의 번호로 나눈다. 번호가 없는 줄과 목 아래의 번호('1)')는 앞 행에 이어 붙인다
const toOrdinanceArticleDrafts = (article: OrdinanceArticle): Draft[] => {
  const {조문번호, 조제목 = '', 조내용 = ''} = article
  const path = toArticleNumber(조문번호.slice(0, 4), 조문번호.slice(4))
  const content = 조내용.trim()
  const body = stripArticleHeader(content, path, 조제목)
  const root: Draft = {
    ...draftOf(
      '조',
      path,
      null,
      content.slice(0, content.length - body.length).trim(),
    ),
    title: 조제목.trim() || null,
  }
  const drafts = [root]
  // 지금 열려 있는 항·호·목. 항이 없는 조는 첫 자리가 빈다
  const open: (Draft | undefined)[] = []
  const lines = body.split('\n').flatMap(splitJoinedItems)
  for (const [index, line] of lines.entries()) {
    const found = findMarker(line)
    const depth = found?.depth ?? KINDS_BY_DEPTH.length
    const kind = KINDS_BY_DEPTH[depth]
    if (!found || !kind) {
      const last = drafts.at(-1)!
      // 제목 바로 뒤에 이어지는 본문은 원문의 띄어쓰기를 지킨다
      last.text =
        index === 0
          ? content.slice(0, content.length - body.length + line.length)
          : `${last.text}\n${line.trimEnd()}`
      continue
    }
    const parent = open.slice(0, depth).findLast(Boolean) ?? root
    const draft = draftOf(
      kind,
      PATHS_BY_DEPTH[depth]!(parent.path, found.marker),
      parent.path,
      line.trim(),
    )
    open.length = depth
    open[depth] = draft
    drafts.push(draft)
  }
  return drafts.map((draft) => ({...draft, text: draft.text.trim()}))
}

// 제목의 '[별표 12]'. '[별표 1~24]'처럼 여러 별표를 파일 하나로 묶기도 한다
const ANNEX_NUMBER =
  /(?:^[^가-힣]*|\[)별표\s*제?(\d+)(?:\s*의\s*(\d+))?(\s*~\s*\d+)?/

// '[별지 제1호 서식]', '별지1. 서약서'
const FORM_NUMBER = /별지\s*(?:제\s*)?(\d+)(?:\s*호)?(?:\s*의\s*(\d+))?/

/**
 * 조례 별표의 종류와 path.
 * 별표구분이 대부분 '서식'으로 오고 별표번호는 붙은 순서일 뿐이라 제목의 번호를 먼저 쓴다.
 * 별표가 아닌 것은 모두 서식으로 보고, 제목에 번호가 없으면 붙은 순서로 구분한다.
 */
const ordinanceAnnexKey = (
  annex: OrdinanceAnnex,
): {kind: ProvisionKind; path: string} => {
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
    const [, no, branch, range = ''] = match
    const path = `${annexPath(no!, branch)}${range.replace(/\s/g, '')}`
    return {kind: '별표', path}
  }
  if (별표구분 === '별표') {
    return {kind: '별표', path: annexPath(별표번호, 별표가지번호)}
  }
  return /^[^가-힣]*별표/.test(title) ? {kind: '별표', path: '별표'} : form()
}

const toOrdinanceAnnexDraft = (
  annex: OrdinanceAnnex,
  serialNo: string | undefined,
): Draft => {
  const {kind, path} = ordinanceAnnexKey(annex)
  const files = toOrdinanceAnnexFiles(annex)
  return {
    ...draftOf(
      kind,
      path,
      null,
      toText(annex.별표내용).trim() || verifiedAnnexText(serialNo, path, files),
    ),
    title: annex.별표제목?.trim() || null,
    files,
  }
}

/** 자치법규 본문. 조문이 줄글이라 줄 앞의 번호로 나눈다. */
export const toOrdinanceProvisions = (body: OrdinanceBody): ProvisionSplit => {
  const readHeading = createHeadingReader()
  return toSplit([
    ...toList(body.조문?.조).flatMap((article) => {
      if (article.조문여부 !== 'N') return [toOrdinanceArticleDrafts(article)]
      return toUnits([readHeading(article.조내용 ?? '')])
    }),
    ...toUnits(
      toList(body.별표?.별표단위).map((annex) =>
        toOrdinanceAnnexDraft(annex, body.자치법규기본정보?.자치법규일련번호),
      ),
    ),
    ...toUnits(
      toSupplementDrafts(splitSupplements(toText(body.부칙?.부칙내용))),
    ),
  ])
}

// 성주군 제54조처럼 같은 줄에 붙은 연속 호만 분리한다. 날짜·산식·인용 번호는 분리하지 않는다.
export const splitJoinedItems = (line: string) => {
  const joined =
    /^(\s*19\.\s*계획관리지역\s*[:：].*?퍼센트 이하\.)\s+(20\.\s*농림지역\s*[:：]\s*\d+퍼센트 이하.*)$/.exec(
      line,
    )
  return joined ? [joined[1]!, joined[2]!] : [line]
}
