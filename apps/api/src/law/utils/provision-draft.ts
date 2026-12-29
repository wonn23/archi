import {LawResponseError} from '@/common/errors/law.error'
import {toSupplement} from '@/common/utils/legal-blocks'
import type {
  ProvisionFile,
  ProvisionItem,
} from '@/law/entities/provision-text.entity'
import {toContentHash} from './content-hash'

// 법령·행정규칙·자치법규 본문을 provision(자리)과 provision_text(글)에 넣을 값으로 바꿀 때 함께 쓰는 것

/** 없어진 조문의 contentHash */
export const DELETED_HASH = 'DELETED'

/** 법 이름만 가리키는 연결이 붙는 자리 */
export const WHOLE_LAW_PATH = '전체'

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
export const createImageCollector = () => {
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

export const joinLines = (lines: string[]): string =>
  lines.filter((line) => line.trim()).join('\n')

/** 글만으로 정할 수 있는 해시. 그림이 있거나 글이 비면 파일을 받은 뒤 정하도록 null을 준다 */
export const toKnownHash = (
  body: string,
  images: ProvisionAttachment[],
): string | null => (body && images.length === 0 ? toContentHash(body) : null)

/** 별표 하나. 삭제한 별표도 "삭제"라고만 적힌 파일이 오지만 보관하지 않는다 */
export const toAnnexDraft = (annex: {
  path: string
  title: string
  text: string
  isDeleted: boolean
  fileUrls: string[]
}): ProvisionDraft => {
  const {path, title, text, isDeleted, fileUrls} = annex
  const {attachments: images, collect} = createImageCollector()
  const body = collect(text).trim()
  return {
    path,
    title,
    body,
    items: [],
    attachments: isDeleted
      ? []
      : [...images, ...fileUrls.map((url) => ({kind: '별표' as const, url}))],
    contentHash: isDeleted ? DELETED_HASH : toKnownHash(body, images),
  }
}

/** 부칙은 개정마다 나뉘지만 한 자리에 모으고, 개정별 글은 items에 둔다. 부칙이 없으면 빈 배열 */
export const toSupplementDrafts = (texts: string[]): ProvisionDraft[] => {
  if (texts.length === 0) return []
  const {attachments, collect} = createImageCollector()
  const items = texts.map((text) => ({
    path: toSupplement('', text).title,
    text: collect(text),
  }))
  const body = joinLines(items.map(({text}) => text))
  return [
    {
      path: '부칙',
      title: '부칙',
      body,
      items,
      attachments,
      contentHash: toKnownHash(body, attachments),
    },
  ]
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
    body || files.length > 0 || contentHash === DELETED_HASH,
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

/** 같은 번호가 두 번 오면 첫 자리에 글과 파일을 모은다. 그림 번호가 겹치는 것은 합치지 못해 실패시킨다 */
export const mergeSamePaths = (drafts: ProvisionDraft[]): ProvisionDraft[] => {
  const merged = new Map<string, ProvisionDraft>()
  for (const draft of drafts) {
    const {path, body, items, attachments} = draft
    const first = merged.get(path)
    if (!first) {
      merged.set(path, draft)
      continue
    }
    const all = [...first.attachments, ...attachments]
    const images = all.filter(({kind}) => kind === '그림')
    LawResponseError.assert(
      images.length === 0,
      `그림이 있는 자리가 두 번 있어 합칠 수 없습니다: ${path}`,
    )
    const joined = joinLines([first.body, body])
    merged.set(path, {
      ...first,
      body: joined,
      items: [...first.items, ...items],
      attachments: all,
      contentHash: toKnownHash(joined, images),
    })
  }
  return [...merged.values()]
}
