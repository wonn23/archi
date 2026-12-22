/** 토지이용행위명 조회(searchLunCd) 요청과 응답 해석. */
import type {EumLandUseName, EumLandUseNamesQuery, EumList} from '@archi/types'
import {count, eumXmlBody, rows, text} from './eum'

export const landUseNamesParams = (query: EumLandUseNamesQuery) => {
  const {landUseNm, pageNo = 1} = query
  return {landUseNm, pageNo: String(pageNo)}
}

export const parseLandUseNames = (doc: unknown): EumList<EumLandUseName> => {
  const body = eumXmlBody(doc)
  return {
    totalCount: count(body.totalSize),
    pageNo: count(body.pageNo),
    totalPages: count(body.totalPage),
    items: rows(body.LunCd).map((name) => ({
      lunNm: text(name.LUN_NM),
      lunCd: text(name.LUN_CD),
      rowNo: count(name.RNUM),
    })),
  }
}
