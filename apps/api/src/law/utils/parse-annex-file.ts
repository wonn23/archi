import {AnnexParseError} from '@/common/errors/law.error'
import {parse} from 'kordoc'

const DOCUMENT_FORMATS = ['HWP', 'HWPX', 'PDF']

/** 그림이 있던 자리에 남기는 표시 */
export const IMAGE_MARK = '[그림]'

// kordoc이 그림 자리에 남기는 마크다운과, 표 칸 안의 HTML 태그. 그림 파일은 따로 두지 않아 가리키는 곳이 없다
const IMAGE_LINK = /!\[[^\]]*\]\([^)]*\)|<img\b[^>]*>/gi

const readDocument = async (bytes: Buffer): Promise<string> => {
  // 그림 속 글자 인식(OCR)은 틀린 글자가 많아 법 기준으로 쓸 수 없으므로 끈다
  const result = await parse(bytes, {ocr: false, images: false})
  if (!result.success) throw new AnnexParseError(result.error)
  return result.markdown.replace(IMAGE_LINK, IMAGE_MARK)
}

/** 별표 파일 하나의 글. 표는 마크다운이나 HTML 표로, 그림은 [그림]으로 나온다. 글을 못 뽑으면 AnnexParseError를 던진다. */
export const parseAnnexFile = async (
  format: string,
  bytes: Buffer,
): Promise<string> => {
  const upperFormat = format.toUpperCase()
  const isPlainText = upperFormat === 'TXT'
  AnnexParseError.assert(
    isPlainText || DOCUMENT_FORMATS.includes(upperFormat),
    `글을 뽑을 수 없는 형식입니다: ${format}`,
  )
  // 자치법규의 TXT 별표는 모두 EUC-KR이다
  const text = isPlainText
    ? new TextDecoder('euc-kr').decode(bytes)
    : await readDocument(bytes)
  const trimmed = text.trim()
  const isEmpty = trimmed.replaceAll(IMAGE_MARK, '').trim() === ''
  AnnexParseError.assert(!isEmpty, '파일에 글이 없습니다')
  return trimmed
}
