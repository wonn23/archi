import type {LegalAnnexFile} from '@archi/types'
import {
  findMarker,
  stripArticleHeader,
  toArticleNumber,
  toList,
  toText,
} from '@/common/utils/legal-blocks'
import {
  type LawAnnex,
  type LawArticle,
  type LawBody,
  toLawAnnexFiles,
} from '@/law/utils/law-document'
import {
  type OrdinanceAnnex,
  type OrdinanceArticle,
  type OrdinanceBody,
  toOrdinanceAnnexFiles,
} from '@/ordinance/utils/ordinance-document'
import {groupBy, uniq} from 'lodash'
import {toContentHash} from './content-hash'

// 법제처 본문(법령·자치법규)을 조·항·호·목·별표 행으로 나눈다. 장·절 제목, 별지 서식, 부칙은 뺀다

export type ProvisionKind = '조' | '항' | '호' | '목' | '별표'

export interface Provision {
  kind: ProvisionKind
  /** 버전 안의 위치(예: 제84조제1항제4호, 별표 24). 규칙의 sourceArticle과 같은 표기다 */
  path: string
  /** 상위 행의 path. 조·별표는 null */
  parentPath: string | null
  title: string | null
  /** 그 행 자신의 글. 아래 행의 글은 넣지 않는다 */
  text: string
  contentHash: string
  isDeleted: boolean
  /** 별표의 파일. 별표가 아니면 null */
  files: LegalAnnexFile[] | null
}

export interface ProvisionSplit {
  /** 원문 순서. 상위 행이 늘 아래 행보다 앞에 온다 */
  provisions: Provision[]
  /** 경로가 겹쳐 한 행으로 둔 조·별표의 path */
  unsplitPaths: string[]
}

type Draft = Omit<Provision, 'contentHash' | 'isDeleted'>

// "삭제 <2009.8.5>"처럼 번호와 제목을 떼면 삭제 표시만 남는 글
const DELETED = /^삭\s*제\s*(?:[<[(〈〔＜［][^<>[\]()]*[>\])〉〕＞］]\s*)*\.?$/

const isDeletedText = ({kind, path, title, text}: Draft): boolean => {
  if (kind === '별표') return false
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
): Draft => ({kind, path, parentPath, title: null, text, files: null})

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
      files: first.kind === '별표' ? files : null,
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

const toLawAnnexDraft = (annex: LawAnnex): Draft => {
  const {별표번호, 별표가지번호, 별표제목, 별표내용} = annex
  return {
    ...draftOf(
      '별표',
      annexPath(별표번호, 별표가지번호),
      null,
      toText(별표내용).trim(),
    ),
    title: 별표제목?.trim() || null,
    files: toLawAnnexFiles(annex),
  }
}

/** 법령 본문. 법제처가 나눠 준 항·호·목을 그대로 행으로 바꾼다. */
export const toLawProvisions = (body: LawBody): ProvisionSplit =>
  toSplit([
    // '전문'은 장·절 제목이다
    ...toList(body.조문?.조문단위)
      .filter(({조문여부}) => 조문여부 === '조문')
      .map(toLawArticleDrafts),
    ...toList(body.별표?.별표단위)
      .filter(({별표구분}) => 별표구분 === '별표')
      .map((annex) => [toLawAnnexDraft(annex)]),
  ])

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
  for (const [index, line] of body.split('\n').entries()) {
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

/**
 * 조례 별표의 path. 별표가 아니면(별지 서식 등) null.
 * 별표구분이 대부분 '서식'으로 오고 별표번호는 붙은 순서일 뿐이라 제목의 번호를 먼저 쓴다.
 */
const ordinanceAnnexPath = (annex: OrdinanceAnnex): string | null => {
  const {별표번호, 별표가지번호, 별표구분, 별표제목 = ''} = annex
  const title = 별표제목.normalize('NFKC')
  if (/^[^가-힣]*별지/.test(title)) return null
  const match = ANNEX_NUMBER.exec(title)
  if (match) {
    const [, no, branch, range = ''] = match
    return `${annexPath(no!, branch)}${range.replace(/\s/g, '')}`
  }
  if (별표구분 === '별표') return annexPath(별표번호, 별표가지번호)
  return /^[^가-힣]*별표/.test(title) ? '별표' : null
}

const toOrdinanceAnnexDrafts = (annex: OrdinanceAnnex): Draft[][] => {
  const path = ordinanceAnnexPath(annex)
  if (!path) return []
  return [
    [
      {
        ...draftOf('별표', path, null, toText(annex.별표내용).trim()),
        title: annex.별표제목?.trim() || null,
        files: toOrdinanceAnnexFiles(annex),
      },
    ],
  ]
}

/** 자치법규 본문. 조문이 줄글이라 줄 앞의 번호로 나눈다. */
export const toOrdinanceProvisions = (body: OrdinanceBody): ProvisionSplit =>
  toSplit([
    // N은 장·절 제목이다
    ...toList(body.조문?.조)
      .filter(({조문여부}) => 조문여부 !== 'N')
      .map(toOrdinanceArticleDrafts),
    ...toList(body.별표?.별표단위).flatMap(toOrdinanceAnnexDrafts),
  ])
