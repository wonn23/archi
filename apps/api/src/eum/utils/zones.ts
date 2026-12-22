/** 지역·지구 코드 조회(searchZone) 요청과 응답 해석. */
import type {EumList, EumZone, EumZonesQuery} from '@archi/types'
import {count, eumXmlBody, rows, text} from './eum'

export const zonesParams = (query: EumZonesQuery) => {
  const {areaCd, uname} = query
  // type은 매뉴얼에서 S로 고정한 값이다.
  return {areaCd, type: 'S', uname}
}

export const parseZones = (doc: unknown): EumList<EumZone> => {
  const body = eumXmlBody(doc)
  return {
    totalCount: count(body.totalSize),
    items: rows(body.ZoneCd).map((zone) => ({
      ucode: text(zone.UCODE),
      uname: text(zone.UNAME),
      lawCode: text(zone.LAW_CD),
      lawName: text(zone.LAW_NM),
    })),
  }
}
