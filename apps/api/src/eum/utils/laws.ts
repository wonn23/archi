/** 토지이용규제 법령정보(luLawInfo) 요청과 응답 해석. */
import type {EumLaw, EumLawsQuery, EumList} from '@archi/types'
import {unescape} from 'lodash'
import {count, eumXmlBody, rows, text} from './eum'

export const lawsParams = (query: EumLawsQuery) => {
  const {areaCd, ucodeList} = query
  // 여러 지역지구는 쉼표로 이어 한 번에 조회한다.
  return {areaCd, ucodeList: ucodeList.join(',')}
}

export const parseLaws = (doc: unknown): EumList<EumLaw> => {
  const body = eumXmlBody(doc)
  return {
    totalCount: count(body.totalSize),
    items: rows(body.EumLaw).map((law) => ({
      ucode: text(law.UCODE),
      uname: text(law.UNAME),
      // '<개정 …>'이 두 번 이스케이프되어 와서 XML을 읽은 뒤에도 '&lt;개정 …&gt;'로 남는다.
      lawContents: unescape(text(law.LAW_CONTENTS)),
      lawLevel: count(law.LAW_LEVEL),
      lawFullCode: text(law.LAW_FULL_CD),
    })),
  }
}
