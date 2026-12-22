/** 고시정보(arMapList) 요청과 응답 해석. */
import type {EumList, EumNotice, EumNoticesQuery} from '@archi/types'
import {count, eumXmlBody, rows, text} from './eum'

export const noticesParams = (query: EumNoticesQuery) => {
  const {areaCd, startDt, endDt, pageNo = 1} = query
  // 페이지 번호만 매뉴얼이 PageNo로 적었다.
  return {areaCd, startDt, endDt, PageNo: String(pageNo)}
}

export const parseNotices = (doc: unknown): EumList<EumNotice> => {
  const body = eumXmlBody(doc)
  return {
    totalCount: count(body.totalSize),
    pageNo: count(body.pageNo),
    totalPages: count(body.totalPage),
    items: rows(body.ArMap).map((notice) => ({
      title: text(notice.TITLE),
      agency: text(notice.AUTHOR),
      noticeDate: text(notice.NTC_DATE),
      registeredAt: text(notice.PUB_DATE),
      link: text(notice.LINK),
      summary: text(notice.SUMMARY),
    })),
  }
}
