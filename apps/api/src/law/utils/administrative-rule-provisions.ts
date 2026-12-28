import {LawResponseError} from '@/common/errors/law.error'
import {toArticleNumber, toText} from '@/common/utils/legal-blocks'
import type {ProvisionItem} from '@/law/entities/provision-text.entity'
import type {AdministrativeRuleBody} from '@/law-open-api/utils/administrative-rule'
import {type LawAnnex, toLawAnnexFiles} from '@/law-open-api/utils/law-document'
import {isDeletedProvision} from '@/legal/document/utils/deleted-provision'
import {unescape} from 'lodash'
import {toLawAnnexPath} from './law-provisions'
import {
  createImageCollector,
  DELETED_HASH,
  joinLines,
  mergeSamePaths,
  type ProvisionDraft,
  toAnnexDraft,
  toKnownHash,
  toSupplementDrafts,
} from './provision-draft'

// 법제처 행정규칙 본문을 provision(자리)과 provision_text(글)에 넣을 값으로 바꾼다

/** 조로 나뉘지 않은 행정규칙의 글 전체가 들어가는 자리 */
export const WHOLE_BODY_PATH = '본문'

// "제5조에 따라", "제5조 제1항의"처럼 조를 인용하며 시작하는 줄은 조로 보지 않는다
const ARTICLE =
  /^제\s*(\d+)\s*조(?:\s*의\s*(\d+))?(?=\s*[(<[]|\s+(?!제\s*\d)|$)\s*(?:\(([^)]*)\))?/
const HEADING = /^제\s*\d+\s*[편장절관](?:\s*의\s*\d+)?(?:\s|$)/
// 장·절 제목은 짧다. 길면 본문이 붙어 온 것이라 버리지 않는다
const MAX_HEADING_LENGTH = 60

const CIRCLED = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳'

/**
 * 줄바꿈 없이 붙어 오는 항을 ①부터 차례로 이어지는 번호에서만 나눈다.
 * 호·목의 번호는 인용이나 수치와 가를 수 없어 나누지 않고 항의 글에 둔다.
 */
const toParagraphs = (body: string): ProvisionItem[] => {
  const starts: number[] = []
  for (const marker of CIRCLED) {
    const start = body.indexOf(marker, starts.at(-1) ?? 0)
    if (start < 0) break
    starts.push(start)
  }
  return starts.map((start, index) => ({
    path: `제${index + 1}항`,
    text: body.slice(start, starts[index + 1]).trim(),
  }))
}

interface ArticleText {
  path: string
  title: string
  lines: string[]
}

// 조가 아닌 줄은 앞 조에 이어 붙인다. 앞에 조가 없으면 '본문' 자리에 둔다
const toArticleTexts = (lines: string[]): ArticleText[] => {
  const articles: ArticleText[] = []
  for (const line of lines) {
    const match = ARTICLE.exec(line)
    const isHeading = HEADING.test(line) && line.length <= MAX_HEADING_LENGTH
    if (match) {
      const [, no, branch, title = ''] = match
      const path = toArticleNumber(no!, branch)
      articles.push({path, title: title.trim(), lines: [line]})
    } else if (!isHeading) {
      const last = articles.at(-1)
      if (last) last.lines.push(line)
      else articles.push({path: WHOLE_BODY_PATH, title: '', lines: [line]})
    }
  }
  return articles
}

const toArticleDraft = (article: ArticleText): ProvisionDraft => {
  const {path, title, lines} = article
  const {attachments, collect} = createImageCollector()
  const body = collect(joinLines(lines)).trim()
  const isArticle = path !== WHOLE_BODY_PATH
  const isDeleted =
    isArticle && isDeletedProvision({kind: '조', path, title, text: body})
  return {
    path,
    title,
    body,
    items: isArticle ? toParagraphs(body) : [],
    attachments,
    contentHash: isDeleted ? DELETED_HASH : toKnownHash(body, attachments),
  }
}

const toRuleAnnexDraft = (annex: LawAnnex): ProvisionDraft => {
  const path = toLawAnnexPath(annex)
  const title = unescape(annex.별표제목?.trim() ?? '')
  const text = toText(annex.별표내용)
  return toAnnexDraft({
    path,
    title,
    text,
    isDeleted: isDeletedProvision({kind: '별표', path, title, text}),
    fileUrls: toLawAnnexFiles(annex).map(({url}) => url),
  })
}

/** 행정규칙 본문을 조, 별표, 부칙으로 나눈다. 장·절 제목과 별지 서식은 버린다. */
export const toAdministrativeRuleProvisions = (
  rule: AdministrativeRuleBody,
): ProvisionDraft[] => {
  const {기본정보, 조문내용, 별표, 부칙} = rule
  const {조문형식여부, 행정규칙명} = 기본정보
  const lines = 조문내용.filter(Boolean)
  const isWhole = 조문형식여부 === 'N' && lines.length > 0
  const articles = isWhole
    ? [{path: WHOLE_BODY_PATH, title: 행정규칙명, lines}]
    : toArticleTexts(lines)
  const drafts = [
    ...articles.map(toArticleDraft),
    ...별표.filter(({별표구분}) => 별표구분 === '별표').map(toRuleAnnexDraft),
    ...toSupplementDrafts(부칙.map(({내용}) => 내용).filter(Boolean)),
  ]
  LawResponseError.assert(drafts.length > 0, undefined, {field: '조문내용'})
  return mergeSamePaths(drafts)
}
