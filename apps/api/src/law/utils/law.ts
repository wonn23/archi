import {LawResponseError} from '@/common/errors/law.error'
import {
  DEFAULT_LAW_STATUSES,
  type LawStatus,
} from '@/law/dto/law-search-request.dto'
import type {Law} from '@/law/entities/laws.entity'

// 법제처 목록 조회 API의 nw 코드
export const LAW_STATUS_CODES: Record<LawStatus, string> = {
  HISTORY: '1',
  SCHEDULED: '2',
  CURRENT: '3',
}

// 법령 시점을 nw 값("2,3")으로 바꾼다. 비어 있으면 시행예정·현행으로 조회한다
export const toLawStatusParam = (statuses?: LawStatus[]) =>
  (statuses?.length ? statuses : DEFAULT_LAW_STATUSES)
    .map((status) => LAW_STATUS_CODES[status])
    .sort()
    .join(',')

// 법제처 목록 조회 응답의 법령 한 건
export interface LawSearchItem {
  id: string
  현행연혁코드: string
  법령일련번호: string
  자법타법여부: string
  법령상세링크: string
  법령명한글: string
  법령구분명: string
  소관부처명: string
  공포번호: string
  제개정구분명: string
  소관부처코드: string
  법령ID: string
  공동부령정보: string
  시행일자: string
  공포일자: string
  법령약칭명: string
}

const LAW_STATUS_NAMES: Record<string, LawStatus> = {
  연혁: 'HISTORY',
  시행예정: 'SCHEDULED',
  현행: 'CURRENT',
}

// "20270617"을 date 컬럼 값 "2027-06-17"로 바꾼다
const toDate = (value: string) => {
  const match = /^(\d{4})(\d{2})(\d{2})$/.exec(value)
  LawResponseError.assert(match, undefined, {field: 'date'})
  return `${match[1]}-${match[2]}-${match[3]}`
}

const emptyToNull = (value: string) => value.trim() || null

// 응답의 상세링크에서 인증키(OC)를 빼고 HTML 엔티티(&amp;)를 푼다
export const toLawDetailPath = (link: string) => {
  const url = new URL(link.replaceAll('&amp;', '&'), 'https://www.law.go.kr')
  url.searchParams.delete('OC')
  return `${url.pathname}${url.search}`
}

// 법제처 목록 조회 응답 한 건을 laws 엔티티 값으로 바꾼다. 응답의 id는 결과 순번이라 버린다
export const toLawEntity = (
  item: LawSearchItem,
): Omit<Law, 'id' | 'createdAt' | 'updatedAt'> => {
  const status = LAW_STATUS_NAMES[item.현행연혁코드]
  LawResponseError.assert(status, undefined, {field: '현행연혁코드'})

  return {
    lawId: item.법령ID,
    lawSerialNo: item.법령일련번호,
    status,
    name: item.법령명한글,
    abbreviation: emptyToNull(item.법령약칭명),
    kindName: item.법령구분명,
    ministryName: item.소관부처명,
    ministryCode: item.소관부처코드,
    promulgationNo: item.공포번호,
    revisionType: item.제개정구분명,
    promulgationDate: toDate(item.공포일자),
    effectiveDate: toDate(item.시행일자),
    selfOrOtherLaw: emptyToNull(item.자법타법여부),
    jointOrdinanceInfo: emptyToNull(item.공동부령정보),
    detailPath: toLawDetailPath(item.법령상세링크),
  }
}
