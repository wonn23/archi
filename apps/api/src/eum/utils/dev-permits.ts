/** 개발 인허가 목록 조회(isDevList) 요청과 응답 해석. 이 서비스만 JSON으로 응답한다. */
import type {EumDevPermit, EumDevPermitsQuery, EumList} from '@archi/types'
import {count, eumJsonBody, rows, text} from './eum'

export const devPermitsParams = (query: EumDevPermitsQuery) => {
  const {areaCd, prmisnDe, pageNo = 1} = query
  return {areaCd, prmisnDe, PageNo: String(pageNo)}
}

export const parseDevPermits = (doc: unknown): EumList<EumDevPermit> => {
  const body = eumJsonBody(doc)
  return {
    totalCount: count(body.cnt),
    pageNo: count(body.pageNo),
    totalPages: count(body.totalPage),
    items: rows(body.list).map((permit) => ({
      no: count(permit.no),
      pnu: text(permit.pnu),
      location: text(permit.lcNm),
      landCategory: text(permit.lndcgrNm),
      areaM2: count(permit.ar),
      zoneName: text(permit.spfcCdNm),
      districtName: text(permit.spcfcCdNm),
      localGovCode: text(permit.locgovManageCd),
      localGovName: text(permit.locgovManageNm),
      actCode: text(permit.seCd),
      actName: text(permit.seCdNm),
      mainActCode: text(permit.reprsntDevlopActionSeCd),
      mainActName: text(permit.reprsntDevlopActionSeCdNm),
      requestedDate: text(permit.reqstDe),
      permittedDate: text(permit.prmisnDe),
      purpose: text(permit.devlopActionPurps),
    })),
  }
}
