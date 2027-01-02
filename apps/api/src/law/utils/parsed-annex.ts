import type {LawKind} from '@/law/entities/law.entity'
import type {ProvisionFile} from '@/law/entities/provision-text.entity'
import type {LawProvision} from '@/law/law-query.service'
import {sortBy, sumBy} from 'lodash'
import {IMAGE_MARK} from './parse-annex-file'

/** 별표 하나를 파싱한 결과 */
export interface ParsedAnnex extends Pick<
  LawProvision,
  'textId' | 'path' | 'title'
> {
  /** 읽은 글. 표는 마크다운이나 HTML 표, 그림은 [그림]이다. 읽지 못했으면 null */
  text: string | null
  /** 글을 가져온 곳. 파일 형식(HWP, HWP+HWP)이나 DB의 본문이다. 읽지 못했으면 null */
  source: string | null
  /** 읽지 못했거나 내용이 빠진 것으로 보이는 이유. 문제가 없으면 비어 있다 */
  issues: string[]
}

/** 같은 별표가 여러 형식으로 있을 때 읽는 순서. 앞의 것을 제대로 읽으면 뒤의 것은 읽지 않는다 */
export const ANNEX_FORMAT_ORDER = ['HWPX', 'HWP', 'PDF']

// DB 본문의 글자 가운데 이보다 많이 파일에 없으면 파일에서 내용이 빠진 것으로 본다.
// 사람이 옮긴 본문은 표의 머리글을 행마다 적어 두어 다 읽은 파일과도 4%쯤 다르다(울산 도시계획 조례 별표 24)
const MAX_MISSING_RATIO = 0.05
// 제목을 뺀 글자 수가 이보다 적으면 내용이 빠진 것으로 본다. 그림이 있으면 내용이 그림 속에 있기 쉬워 더 넉넉히 본다
const MIN_LETTERS = 5
const MIN_LETTERS_WITH_IMAGE = 100

// 행정규칙은 별표 말고도 여러 이름으로 붙인다. 모두 별표처럼 파일을 읽는다
const ANNEX_PATH = /^(?:별표|별첨|별도|부표|부록|붙임)(?:\s|$)/

export const isAnnex = ({path}: Pick<LawProvision, 'path'>): boolean =>
  ANNEX_PATH.test(path)

/** 파일에서 글을 읽어야 하는 자리. 별표와, 글 없이 전문을 파일로만 올린 행정규칙의 본문이다 */
export const isReadFromFile = (
  provision: Pick<LawProvision, 'path' | 'body' | 'files'>,
): boolean => {
  const {body, files} = provision
  const isFileOnly = body === '' && files.length > 0
  return isAnnex(provision) || isFileOnly
}

/**
 * 별표를 읽는 방법들. 방법 하나는 함께 읽어 이을 파일들이고, 앞의 방법이 안 되면 다음 방법을 쓴다.
 * 법령과 행정규칙은 같은 별표를 여러 형식으로 주므로 하나씩 읽고, 자치법규는 같은 번호로 올라온 파일이
 * 여럿이면 내용이 다를 수 있어 모두 잇는다.
 */
export const toReadingPlans = (
  kind: LawKind,
  files: ProvisionFile[],
): ProvisionFile[][] => {
  if (files.length === 0) return []
  if (kind === '자치법규') return [files]
  const orderOf = ({format}: ProvisionFile) => {
    const index = ANNEX_FORMAT_ORDER.indexOf(format.toUpperCase())
    return index === -1 ? ANNEX_FORMAT_ORDER.length : index
  }
  return sortBy(files, orderOf).map((file) => [file])
}

// 표 태그, 선 문자, 띄어쓰기는 형식마다 달라 한글·영문·숫자만 비교한다
const toLetters = (text: string): string =>
  text
    .replaceAll(IMAGE_MARK, '')
    .replace(/<[^>]*>/g, '')
    .replace(/[^가-힣A-Za-z0-9]/g, '')

const countLetters = (letters: string): Map<string, number> => {
  const counts = new Map<string, number>()
  for (const letter of letters) {
    counts.set(letter, (counts.get(letter) ?? 0) + 1)
  }
  return counts
}

// 표를 읽는 순서가 달라도 되도록 글자의 순서는 보지 않고 개수만 비교한다
const missingRatio = (body: string, text: string): number => {
  const bodyLetters = toLetters(body)
  if (bodyLetters === '') return 0
  const textCounts = countLetters(toLetters(text))
  const missingCount = sumBy(
    [...countLetters(bodyLetters)],
    ([letter, count]) => Math.max(0, count - (textCounts.get(letter) ?? 0)),
  )
  return missingCount / bodyLetters.length
}

/** 파일에서 읽은 글에 내용이 빠진 것으로 보이는 이유. 괜찮으면 null */
export const findMissingContent = (
  annex: Pick<LawProvision, 'title' | 'body'>,
  text: string,
): string | null => {
  const {title, body} = annex
  if (body.trim() !== '') {
    const ratio = missingRatio(body, text)
    return ratio > MAX_MISSING_RATIO
      ? `DB 본문의 글자 ${Math.round(ratio * 100)}%가 파일에 없습니다`
      : null
  }
  const letters = toLetters(text)
  const letterCount = letters.replace(toLetters(title), '').length
  const hasImage = text.includes(IMAGE_MARK)
  const isShortWithImage = hasImage && letterCount < MIN_LETTERS_WITH_IMAGE
  if (isShortWithImage) {
    return '글이 적고 그림이 있어 내용이 그림 속에 있을 수 있습니다'
  }
  const isDeleted = letters.includes('삭제')
  const isShort = letterCount < MIN_LETTERS
  return isShort && !isDeleted ? '제목 말고는 글이 거의 없습니다' : null
}
