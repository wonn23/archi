import {
  toArticleNumber,
  toList,
  toSupplement,
  toText,
} from '@/common/utils/legal-blocks'
import {LawResponseError} from '@/common/errors/law.error'
import type {
  ProvisionFile,
  ProvisionItem,
} from '@/law/entities/provision-text.entity'
import {
  type LawAnnex,
  type LawArticle,
  type LawBody,
  toLawAnnexFiles,
} from '@/law-open-api/utils/law-document'
import {toContentHash} from '@/legal/document/utils/content-hash'
import {unescape, uniqBy} from 'lodash'

// 법제처 법령 본문을 provision(자리)과 provision_text(글)에 넣을 값으로 바꾼다

/** 없어진 조문의 contentHash */
export const DELETED_HASH = 'DELETED'

/** 내려받아 보관할 파일. kind가 그림이면 글의 [그림 1] 자리에 순서대로 들어간다 */
export interface ProvisionAttachment {
  kind: '별표' | '그림'
  url: string
}

export interface ProvisionDraft {
  path: string
  title: string
  body: string
  items: ProvisionItem[]
  attachments: ProvisionAttachment[]
  /** 그림이 있거나 글이 빈 별표는 파일을 받아야 해시를 정할 수 있어 null이다 */
  contentHash: string | null
}

/** 파일까지 받아 저장할 수 있게 된 글 */
export interface ProvisionContent extends Omit<
  ProvisionDraft,
  'attachments' | 'contentHash'
> {
  files: ProvisionFile[]
  contentHash: string
}

const IMAGE_TAG = /<img\b([^>]*)>(?:<\/img>)?|<\/img>/g

// 그림 태그를 [그림 1]로 바꾸고 주소를 모은다. 태그 안에 글이 함께 오면 글은 남긴다
const createImageCollector = () => {
  const attachments: ProvisionAttachment[] = []
  const collect = (text: string): string =>
    text.replace(IMAGE_TAG, (_tag, attributes?: string) => {
      if (attributes === undefined) return ''
      const src = /\bsrc="([^"]+)"/.exec(attributes)?.[1]
      const id = /\bid="(\d+)"/.exec(attributes)?.[1]
      const url = src
        ? src.replaceAll('&amp;', '&')
        : `/LSW/flDownload.do?flSeq=${id}`
      LawResponseError.assert(src || id, '그림 주소를 읽지 못했습니다')
      attachments.push({kind: '그림', url})
      return `[그림 ${attachments.length}]`
    })
  return {attachments, collect}
}

const joinLines = (lines: string[]): string =>
  lines.filter((line) => line.trim()).join('\n')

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

const toKnownHash = (
  body: string,
  images: ProvisionAttachment[],
): string | null => (body && images.length === 0 ? toContentHash(body) : null)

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
const toAnnexPath = ({별표구분, 별표번호, 별표가지번호}: LawAnnex): string => {
  const branch = Number(별표가지번호)
  return `${별표구분} ${Number(별표번호)}${branch ? `의${branch}` : ''}`
}

const toAnnexDraft = (annex: LawAnnex): ProvisionDraft => {
  const {별표제목, 별표내용} = annex
  // 제목의 꺾쇠는 "삭제 &lt;2000.6.27&gt;"처럼 온다
  const title = unescape(별표제목?.trim() ?? '')
  const {attachments: images, collect} = createImageCollector()
  const body = collect(toText(별표내용)).trim()
  const isDeletedAnnex = /^삭\s*제\s*(?:<[^>]*>)?$/.test(title)
  return {
    path: toAnnexPath(annex),
    title,
    body,
    items: [],
    // 삭제한 별표도 "삭제"라고만 적힌 파일이 오지만 보관하지 않는다
    attachments: isDeletedAnnex
      ? []
      : [
          ...images,
          ...toLawAnnexFiles(annex).map(({url}) => ({
            kind: '별표' as const,
            url,
          })),
        ],
    contentHash: isDeletedAnnex ? DELETED_HASH : toKnownHash(body, images),
  }
}

// 부칙은 개정마다 나뉘어 오지만 한 자리에 모으고, 개정별 글은 items에 둔다
const toSupplementDrafts = (law: LawBody): ProvisionDraft[] => {
  const items = toList(law.부칙?.부칙단위).map(({부칙내용}) => {
    const text = toText(부칙내용).trim()
    return {path: toSupplement('', text).title, text}
  })
  if (items.length === 0) return []
  const {attachments, collect} = createImageCollector()
  const collected = items.map(({path, text}) => ({path, text: collect(text)}))
  const body = joinLines(collected.map(({text}) => text))
  return [
    {
      path: '부칙',
      title: '부칙',
      body,
      items: collected,
      attachments,
      contentHash: toKnownHash(body, attachments),
    },
  ]
}

/** 법령 본문을 조, 별표, 부칙으로 나눈다. 장·절 제목과 별지 서식은 버린다. */
export const toLawProvisions = (body: LawBody): ProvisionDraft[] => {
  const drafts = [
    ...toList(body.조문?.조문단위)
      .filter(({조문여부}) => 조문여부 === '조문')
      .map(toArticleDraft),
    ...toList(body.별표?.별표단위)
      .filter(({별표구분}) => 별표구분 !== '서식')
      .map(toAnnexDraft),
    ...toSupplementDrafts(body),
  ]
  LawResponseError.assert(drafts.length > 0, undefined, {field: '조문'})
  LawResponseError.assert(
    uniqBy(drafts, 'path').length === drafts.length,
    '같은 번호의 조가 두 번 있는 법령은 아직 저장할 수 없습니다',
  )
  return drafts
}

/**
 * 받은 파일을 붙여 저장할 값을 만든다. files는 draft.attachments와 순서가 같다.
 * 파일 주소는 시행본마다 바뀌므로 해시에는 그림의 내용만 넣는다. 글이 빈 별표는 파일로 바뀜을 가른다.
 */
export const toProvisionContent = (
  draft: ProvisionDraft,
  files: ProvisionFile[],
): ProvisionContent => {
  const {attachments, contentHash, ...text} = draft
  const {body, path} = text
  const images = files.filter((_, index) => attachments[index]?.kind === '그림')
  const hashed = body ? images : files
  LawResponseError.assert(
    body || files.length > 0,
    `글도 파일도 없는 별표가 있습니다: ${path}`,
  )
  return {
    ...text,
    files,
    contentHash:
      contentHash ??
      toContentHash([body, ...hashed.map(({sha256}) => sha256)].join('\n')),
  }
}
