import {LawResponseError} from '@/common/errors/law.error'
import {toArticleNumber, toList, toText} from '@/common/utils/legal-blocks'
import {
  type OrdinanceAnnex,
  type OrdinanceArticle,
  type OrdinanceBody,
  splitSupplements,
  toOrdinanceAnnexFiles,
} from '@/law-open-api/utils/ordinance-document'
import {isDeletedProvision} from '@/legal/document/utils/deleted-provision'
import {
  ordinanceAnnexKey,
  toOrdinanceArticleDrafts,
} from '@/legal/sync/utils/split-provisions'
import {verifiedAnnexText} from '@/legal/sync/utils/verified-ordinance-annexes'
import {unescape} from 'lodash'
import {
  createImageCollector,
  DELETED_HASH,
  mergeSamePaths,
  type ProvisionDraft,
  toAnnexDraft,
  toKnownHash,
  toSupplementDrafts,
} from './provision-draft'

// 법제처 자치법규 본문을 provision(자리)과 provision_text(글)에 넣을 값으로 바꾼다

// 조 하나가 줄글로 오므로 줄 앞의 번호로 항·호·목을 나눈다
const toArticleDraft = (article: OrdinanceArticle): ProvisionDraft => {
  const {조문번호, 조제목 = '', 조내용 = ''} = article
  const path = toArticleNumber(조문번호.slice(0, 4), 조문번호.slice(4))
  const title = 조제목.trim()
  const {attachments, collect} = createImageCollector()
  const body = collect(조내용).trim()
  const [, ...parts] = toOrdinanceArticleDrafts({...article, 조내용: body})
  const isDeleted = isDeletedProvision({kind: '조', path, title, text: body})
  return {
    path,
    title,
    body,
    items: parts.map((part) => ({
      path: part.path.slice(path.length),
      text: part.text,
    })),
    attachments,
    contentHash: isDeleted ? DELETED_HASH : toKnownHash(body, attachments),
  }
}

const FORM_TITLE =
  /별지|서\s*식|(?:신청|요청|신고|통지|보고|서약|확인|증명|청구|의뢰|위임|허가|동의)서|대장|명부|위임장/

// 번호도 서식 이름도 없이 '별지'로만 올린 파일. 별표가 모두 이 파일 하나에 묶여 있을 수 있다
const BUNDLE_TITLE = /^별지\s*(?:별표|서식)?$/

// "[별지 19]생산관리지역 안에서 건축할 수 있는 건축물"처럼 별표를 별지로 잘못 적은 제목을 바로잡는다
const fixMislabeledTitle = (title: string): string => {
  const fixed = title.replace(/^([[【]\s*)별지(\s*\d+\s*[\]】])/, '$1별표$2')
  return FORM_TITLE.test(fixed) ? title : fixed
}

// 별지 서식은 버린다. 별표구분이 '서식'이어도 제목이 서식의 이름이 아니면 별표일 수 있어 제목으로 자리를 만든다
const toAnnexPath = (
  annex: OrdinanceAnnex,
  title: string,
  isBundled: boolean,
): string | null => {
  // "【별표 1】~【별표 4】"처럼 묶은 파일이 별표 1로만 보이지 않게 "별표 1~4"로 맞춘다
  const 별표제목 = title.replace(/[\]】]\s*~\s*[[【]\s*별표\s*/g, '~')
  const {kind, path} = ordinanceAnnexKey({...annex, 별표제목})
  if (kind === '별표') return path
  if (isBundled && BUNDLE_TITLE.test(title)) return `별표 (${title})`
  return !title || FORM_TITLE.test(title) ? null : `별표 (${title})`
}

const toAnnexDrafts = (
  annex: OrdinanceAnnex,
  serialNo: string | undefined,
  isBundled: boolean,
): ProvisionDraft[] => {
  const title = fixMislabeledTitle(unescape(annex.별표제목?.trim() ?? ''))
  const path = toAnnexPath(annex, title, isBundled)
  if (!path) return []
  const files = toOrdinanceAnnexFiles(annex)
  const text = toText(annex.별표내용).trim()
  return [
    toAnnexDraft({
      path,
      title,
      // 글이 비어 오는 별표 가운데 원본 파일에서 옮겨 대조한 것은 그 글을 쓴다
      text: text || verifiedAnnexText(serialNo, path, files),
      isDeleted: isDeletedProvision({kind: '별표', path, title, text}),
      fileUrls: files.map(({url}) => url),
    }),
  ]
}

/** 자치법규 본문을 조, 별표, 부칙으로 나눈다. 장·절 제목과 별지 서식은 버린다. */
export const toOrdinanceProvisions = (
  body: OrdinanceBody,
): ProvisionDraft[] => {
  const serialNo = body.자치법규기본정보?.자치법규일련번호
  const articles = toList(body.조문?.조)
    .filter(({조문여부}) => 조문여부 !== 'N')
    .map(toArticleDraft)
  const toAnnexes = (isBundled: boolean) =>
    toList(body.별표?.별표단위).flatMap((annex) =>
      toAnnexDrafts(annex, serialNo, isBundled),
    )
  const annexes = toAnnexes(false)
  // 조문은 별표를 가리키는데 별표가 하나도 없으면 '별지' 파일에 묶여 있는 것으로 본다
  const citesAnnex = articles.some((article) => /별표\s*\d/.test(article.body))
  const isBundled = annexes.length === 0 && citesAnnex
  const drafts = [
    ...articles,
    ...(isBundled ? toAnnexes(true) : annexes),
    ...toSupplementDrafts(splitSupplements(toText(body.부칙?.부칙내용))),
  ]
  LawResponseError.assert(drafts.length > 0, undefined, {field: '조문'})
  return mergeSamePaths(drafts)
}
