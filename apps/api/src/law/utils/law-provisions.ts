import {toArticleNumber, toList, toText} from '@/common/utils/legal-blocks'
import {LawResponseError} from '@/common/errors/law.error'
import type {ProvisionItem} from '@/law/entities/provision-text.entity'
import {
  type LawAnnex,
  type LawArticle,
  type LawBody,
  toLawAnnexFiles,
} from '@/law-open-api/utils/law-document'
import {uniqBy, unescape} from 'lodash'
import {
  createImageCollector,
  DELETED_HASH,
  joinLines,
  type ProvisionDraft,
  toAnnexDraft,
  toKnownHash,
  toSupplementDrafts,
} from './provision-draft'

// 법제처 법령 본문을 provision(자리)과 provision_text(글)에 넣을 값으로 바꾼다

// '①' → 1, '8의2.' → 8의2, '가.' → 가
const toNumber = (marker: string): string =>
  marker.normalize('NFKC').replace(/[.\s]/g, '')

const subparagraphPath = (marker: string): string => {
  const [no, branch] = toNumber(marker).split('의')
  return `제${no}호${branch ? `의${branch}` : ''}`
}

// 항·호·목마다 한 줄. path는 조 안의 위치다(제1항제2호가목)
const toItems = ({항}: LawArticle): ProvisionItem[] =>
  toList(항).flatMap(({항번호, 항내용, 호}) => {
    // 항 없이 호만 있는 조는 항번호가 없는 객체로 온다
    const paragraph = 항번호?.trim() ? `제${toNumber(항번호)}항` : ''
    const text = toText(항내용).trim()
    return [
      ...(text ? [{path: paragraph, text}] : []),
      ...toList(호).flatMap(({호번호 = '', 호내용, 목}) => {
        const path = `${paragraph}${subparagraphPath(호번호)}`
        return [
          {path, text: toText(호내용).trim()},
          ...toList(목).map(({목번호 = '', 목내용}) => ({
            path: `${path}${toNumber(목번호)}목`,
            text: toText(목내용).trim(),
          })),
        ]
      }),
    ]
  })

// "제35조 삭제 <2019.4.30>"처럼 제목과 항 없이 삭제했다는 말만 남은 조
const isDeleted = ({조문제목, 조문내용, 항}: LawArticle): boolean =>
  !조문제목?.trim() &&
  toList(항).length === 0 &&
  /^제[^<]*\s삭\s*제\s*(?:<[^>]*>)?$/.test(toText(조문내용).trim())

const toArticleDraft = (article: LawArticle): ProvisionDraft => {
  const {조문번호, 조문가지번호, 조문제목, 조문내용} = article
  const {attachments, collect} = createImageCollector()
  const head = collect(toText(조문내용).trim())
  const items = toItems(article).map(({path, text}) => ({
    path,
    text: collect(text),
  }))
  const body = joinLines([head, ...items.map(({text}) => text)])
  return {
    path: toArticleNumber(조문번호, 조문가지번호),
    title: 조문제목?.trim() ?? '',
    body,
    items,
    attachments,
    contentHash: isDeleted(article)
      ? DELETED_HASH
      : toKnownHash(body, attachments),
  }
}

// "별표 4", "별표 1의2"
export const toLawAnnexPath = ({
  별표구분,
  별표번호,
  별표가지번호,
}: LawAnnex): string => {
  const branch = Number(별표가지번호)
  return `${별표구분} ${Number(별표번호)}${branch ? `의${branch}` : ''}`
}

const toLawAnnexDraft = (annex: LawAnnex): ProvisionDraft => {
  const {별표제목, 별표내용} = annex
  // 제목의 꺾쇠는 "삭제 &lt;2000.6.27&gt;"처럼 온다
  const title = unescape(별표제목?.trim() ?? '')
  return toAnnexDraft({
    path: toLawAnnexPath(annex),
    title,
    text: toText(별표내용),
    isDeleted: /^삭\s*제\s*(?:<[^>]*>)?$/.test(title),
    fileUrls: toLawAnnexFiles(annex).map(({url}) => url),
  })
}

/** 법령 본문을 조, 별표, 부칙으로 나눈다. 장·절 제목과 별지 서식은 버린다. */
export const toLawProvisions = (body: LawBody): ProvisionDraft[] => {
  const drafts = [
    ...toList(body.조문?.조문단위)
      .filter(({조문여부}) => 조문여부 === '조문')
      .map(toArticleDraft),
    ...toList(body.별표?.별표단위)
      .filter(({별표구분}) => 별표구분 !== '서식')
      .map(toLawAnnexDraft),
    ...toSupplementDrafts(
      toList(body.부칙?.부칙단위).map(({부칙내용}) => toText(부칙내용).trim()),
    ),
  ]
  LawResponseError.assert(drafts.length > 0, undefined, {field: '조문'})
  LawResponseError.assert(
    uniqBy(drafts, 'path').length === drafts.length,
    '같은 번호의 조가 두 번 있는 법령은 아직 저장할 수 없습니다',
  )
  return drafts
}
