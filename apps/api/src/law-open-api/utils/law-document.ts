import type {
  LegalAnnex,
  LegalAnnexFile,
  LegalArticle,
  LegalBlock,
  LegalDocumentContent,
} from '@archi/types'
import {LawResponseError} from '@/common/errors/law.error'
import {
  splitImages,
  stripArticleHeader,
  toArticleNumber,
  toBlocks,
  toLawFileUrl,
  toList,
  toSupplement,
  toText,
} from '@/common/utils/legal-blocks'
import {lawSourceUrl} from '@/common/utils/law-source-url'
import {emptyToNull, toDate} from '@/common/utils/open-law-response'

// 법제처 현행법령 본문 응답(JSON) 가운데 화면에 쓰는 부분. 한 건뿐인 목록은 배열이 아닌 객체로 온다
type OneOrMany<T> = T | T[]

interface LawItem {
  호내용?: unknown
  호번호?: string
  목?: OneOrMany<{목번호?: string; 목내용?: unknown}>
}

interface LawParagraph {
  항번호?: string
  항내용?: unknown
  호?: OneOrMany<LawItem>
}

export interface LawArticle {
  조문번호: string
  조문가지번호?: string
  // '전문'은 장·절 제목, '조문'은 조
  조문여부: string
  조문제목?: string
  조문내용?: unknown
  조문시행일자?: string
  // [전문개정 2008.10.29]처럼 신설·개정·이동 이력
  조문참고자료?: unknown
  // 항 없이 호만 있는 조는 항내용 없는 객체 하나로 온다
  항?: OneOrMany<LawParagraph>
}

export interface LawAnnex {
  별표키: string
  별표번호: string
  별표가지번호?: string
  // 별표, 서식 등
  별표구분: string
  별표제목?: string
  별표내용?: unknown
  별표시행일자?: string
  별표서식파일링크?: string
  별표서식PDF파일링크?: string
}

interface LawSupplement {
  부칙키: string
  부칙내용?: unknown
}

export interface LawBody {
  기본정보?: {
    법령ID?: string
    법령명_한글: string
    소관부처?: {content?: string}
    제개정구분: string
    공포번호: string
    공포일자: string
    시행일자: string
  }
  조문?: {조문단위?: OneOrMany<LawArticle>}
  별표?: {별표단위?: OneOrMany<LawAnnex>}
  부칙?: {부칙단위?: OneOrMany<LawSupplement>}
}

const toOptionalDate = (value: string | undefined): string | null =>
  value?.trim() ? toDate(value.trim()) : null

const toParagraphBlocks = ({항내용, 호}: LawParagraph): LegalBlock[] => [
  ...toBlocks(항내용, 0),
  ...toList(호).flatMap(({호내용, 목}) => [
    ...toBlocks(호내용, 1),
    ...toList(목).flatMap(({목내용}) => toBlocks(목내용, 2)),
  ]),
]

const toArticle = (article: LawArticle, index: number): LegalArticle => {
  const {
    조문번호,
    조문가지번호,
    조문여부,
    조문제목,
    조문내용,
    조문시행일자,
    조문참고자료,
    항,
  } = article
  const content = toText(조문내용)
  // 조문키는 한 법령 안에서 겹치기도 해 순서를 key로 쓴다
  const key = String(index)
  const effectiveDate = toOptionalDate(조문시행일자)
  const reference = emptyToNull(toText(조문참고자료))
  if (조문여부 !== '조문') {
    return {
      key,
      number: null,
      title: content.trim(),
      effectiveDate,
      reference,
      blocks: [],
    }
  }
  const number = toArticleNumber(조문번호, 조문가지번호)
  const title = 조문제목 ?? ''
  return {
    key,
    number,
    title,
    effectiveDate,
    reference,
    blocks: [
      ...toBlocks(stripArticleHeader(content, number, title)),
      ...toList(항).flatMap(toParagraphBlocks),
    ],
  }
}

const toAnnexLabel = ({별표구분, 별표번호, 별표가지번호}: LawAnnex): string => {
  const branch = Number(별표가지번호) ? `의${Number(별표가지번호)}` : ''
  return 별표구분 === '서식'
    ? `[별지 제${Number(별표번호)}호${branch}서식]`
    : `[${별표구분} ${Number(별표번호)}${branch}]`
}

export const toLawAnnexFiles = (annex: LawAnnex): LegalAnnexFile[] => {
  const {별표서식파일링크, 별표서식PDF파일링크} = annex
  return [
    {format: 'PDF', url: toLawFileUrl(별표서식PDF파일링크)},
    {format: 'HWP', url: toLawFileUrl(별표서식파일링크)},
  ].flatMap(({format, url}) => (url ? [{format, url}] : []))
}

const toAnnex = (annex: LawAnnex): LegalAnnex => {
  const {별표키, 별표제목, 별표내용, 별표시행일자} = annex
  return {
    key: 별표키,
    title: `${toAnnexLabel(annex)} ${별표제목 ?? ''}`.trim(),
    effectiveDate: toOptionalDate(별표시행일자),
    blocks: splitImages(toText(별표내용)),
    files: toLawAnnexFiles(annex),
  }
}

// 본문 응답에서 기본정보가 있는 법령 본문을 꺼낸다
export const toLawBody = (
  response: unknown,
): LawBody & {기본정보: NonNullable<LawBody['기본정보']>} => {
  const {법령: law} = response as {법령?: LawBody}
  const info = law?.기본정보
  LawResponseError.assert(info, undefined, {field: '기본정보'})
  return {...law, 기본정보: info}
}

// 현행법령 본문 응답을 화면에 보여 줄 문서로 바꾼다
export const toLawDocument = (
  response: unknown,
  lawSerialNo: string,
): LegalDocumentContent => {
  const law = toLawBody(response)
  const info = law.기본정보
  return {
    title: info.법령명_한글,
    organization: info.소관부처?.content ?? '',
    revisionType: info.제개정구분,
    promulgationNo: info.공포번호,
    promulgationDate: toDate(info.공포일자),
    effectiveDate: toDate(info.시행일자),
    sourceUrl: lawSourceUrl(lawSerialNo, info.시행일자),
    articles: toList(law.조문?.조문단위).map(toArticle),
    annexes: toList(law.별표?.별표단위).map(toAnnex),
    supplements: toList(law.부칙?.부칙단위)
      .map(({부칙키, 부칙내용}) => toSupplement(부칙키, 부칙내용))
      .reverse(),
  }
}
