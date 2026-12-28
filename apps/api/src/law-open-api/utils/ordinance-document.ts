import type {
  LegalAnnex,
  LegalAnnexFile,
  LegalArticle,
  LegalDocumentContent,
} from '@archi/types'
import {LawResponseError} from '@/common/errors/law.error'
import {
  splitImages,
  stripArticleHeader,
  toArticleNumber,
  toLawFileUrl,
  toList,
  toMarkedBlocks,
  toSupplement,
  toText,
} from '@/common/utils/legal-blocks'
import {ordinanceSourceUrl} from '@/common/utils/law-source-url'
import {toDate} from '@/common/utils/open-law-response'
import {parseOpenLawXml} from '@/common/utils/open-law-xml'

// 법제처 자치법규 본문 응답(XML) 가운데 화면에 쓰는 부분. 한 건뿐인 목록은 배열이 아닌 객체로 온다
type OneOrMany<T> = T | T[]

export interface OrdinanceArticle {
  // 조 4자리 + 가지번호 2자리
  조문번호: string
  // Y는 조, N은 장·절 제목
  조문여부: string
  조제목?: string
  조내용?: string
}

export interface OrdinanceAnnex {
  // 별표 본문 화면(ordinBylInfoPLinkR.do)의 bylSeq
  별표키?: string
  별표번호: string
  별표가지번호?: string
  // 별표인데도 '서식'으로 오는 조례가 많아 제목과 함께 봐야 한다
  별표구분?: string
  별표제목?: string
  별표내용?: string
  // hwp, hwpx, pdf 등
  별표첨부파일구분?: string
  // 이름과 달리 파일 주소가 온다
  별표첨부파일명?: string
}

export interface OrdinanceBody {
  자치법규기본정보?: {
    자치법규ID: string
    자치법규일련번호: string
    자치법규명: string
    지자체기관명: string
    제개정정보: string
    공포번호: string
    공포일자: string
    시행일자: string
  }
  조문?: {조?: OneOrMany<OrdinanceArticle>}
  별표?: {별표단위?: OneOrMany<OrdinanceAnnex>}
  // 훈령·예규·고시·기타는 별표 아래가 아니라 여기로 온다
  별표단위?: OneOrMany<OrdinanceAnnex>
  부칙?: {부칙내용?: OneOrMany<string>}
}

const toArticle = (article: OrdinanceArticle, index: number): LegalArticle => {
  const {조문번호, 조문여부, 조제목 = '', 조내용 = ''} = article
  // 장·절 제목은 조문번호가 모두 000000이라 순서를 key로 쓴다
  const key = String(index)
  if (조문여부 === 'N') {
    return {
      key,
      number: null,
      title: 조내용.trim(),
      effectiveDate: null,
      reference: null,
      blocks: [],
    }
  }
  const number = toArticleNumber(조문번호.slice(0, 4), 조문번호.slice(4))
  return {
    key,
    number,
    title: 조제목,
    effectiveDate: null,
    reference: null,
    blocks: toMarkedBlocks(stripArticleHeader(조내용, number, 조제목)),
  }
}

export const toOrdinanceAnnexFiles = (
  annex: OrdinanceAnnex,
): LegalAnnexFile[] => {
  const {별표첨부파일구분, 별표첨부파일명} = annex
  const url = toLawFileUrl(별표첨부파일명)
  return url ? [{format: (별표첨부파일구분 || '파일').toUpperCase(), url}] : []
}

const toAnnex = (annex: OrdinanceAnnex, index: number): LegalAnnex => {
  const {별표제목, 별표내용} = annex
  return {
    key: String(index),
    title: 별표제목 || `별표 ${index + 1}`,
    effectiveDate: null,
    blocks: splitImages(toText(별표내용)),
    files: toOrdinanceAnnexFiles(annex),
  }
}

// 부칙은 개정마다 나뉘지 않고 한 글로 이어 온다
export const splitSupplements = (text: string): string[] =>
  text
    .split(/\n(?=\s*부\s*칙)/)
    .map((part) => part.trim())
    .filter(Boolean)

// 본문 응답(XML)에서 LawService의 내용을 그대로 꺼낸다
export const parseOrdinance = (response: unknown): OrdinanceBody =>
  parseOpenLawXml<OrdinanceBody>(
    response,
    'LawService',
    '해당 자치법규를 찾지 못했습니다. 자치법규일련번호가 맞는지 확인하세요',
  )

// 기본정보가 있는지 확인하고, 종류마다 다른 별표의 자리를 별표.별표단위 배열로 맞춘다
export const toOrdinanceBody = (
  parsed: OrdinanceBody,
): OrdinanceBody & {
  자치법규기본정보: NonNullable<OrdinanceBody['자치법규기본정보']>
} => {
  const {별표단위, ...body} = parsed
  const info = body.자치법규기본정보
  LawResponseError.assert(info, undefined, {field: '자치법규기본정보'})
  return {
    ...body,
    자치법규기본정보: info,
    별표: {별표단위: [...toList(body.별표?.별표단위), ...toList(별표단위)]},
  }
}

// 자치법규 본문 응답을 화면에 보여 줄 문서로 바꾼다
export const toOrdinanceDocument = (
  response: unknown,
): LegalDocumentContent => {
  const body = toOrdinanceBody(parseOrdinance(response))
  const info = body.자치법규기본정보
  return {
    title: info.자치법규명,
    organization: info.지자체기관명,
    revisionType: info.제개정정보,
    promulgationNo: info.공포번호,
    promulgationDate: toDate(info.공포일자),
    effectiveDate: toDate(info.시행일자),
    sourceUrl: ordinanceSourceUrl(info.자치법규일련번호),
    articles: toList(body.조문?.조).map(toArticle),
    annexes: toList(body.별표?.별표단위).map(toAnnex),
    supplements: splitSupplements(toText(body.부칙?.부칙내용))
      .map((part, index) => toSupplement(String(index), part))
      .reverse(),
  }
}
