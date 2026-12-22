/** 고시정보(arMapList) 요청과 응답 해석. */
import type {EumList, EumNotice, EumNoticesQuery} from '@archi/types'
import {count, eumXmlBody, rows, text} from './eum'

export const noticesParams = (query: EumNoticesQuery) => {
  const {areaCd, startDt, endDt, pageNo = 1} = query
  // 매뉴얼에는 PageNo로 적혀 있지만, PageNo로 보내면 토지이음이 무시하고 늘 1쪽을 돌려준다.
  return {areaCd, startDt, endDt, pageNo: String(pageNo)}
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
