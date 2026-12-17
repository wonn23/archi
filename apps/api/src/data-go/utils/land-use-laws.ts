/** 토지이용규제법령정보서비스(LuLawInfoService/DTluLawInfo) 요청 주소와 응답 해석. */
import type {LandUseLaw, LandUseLawsQuery} from '@archi/types'
import {isEqual, uniqWith} from 'lodash'
import {DATA_GO_BASE_URL, dataGoItems} from './data-go'

export const LAND_USE_LAWS_URL = `${DATA_GO_BASE_URL}/LuLawInfoService/DTluLawInfo`

interface LandUseLawsItems {
  item?: {
    UCODE?: string
    UNAME?: string
    LAW_CONTENTS?: string
    LAW_LEVEL?: string
    LAW_FULL_CD?: string
  }[]
}

/** 요청 URL. 인증키가 들어가므로 로그·오류 메시지에 남기지 않는다. */
export const landUseLawsUrl = (
  query: LandUseLawsQuery,
  key: string,
): string => {
  const params = new URLSearchParams({
    serviceKey: key,
    areaCd: query.areaCd,
    // 여러 지역지구는 쉼표로 이어 한 번에 조회한다.
    ucodeList: query.ucodeList.join(','),
  })
  return `${LAND_USE_LAWS_URL}?${params}`
}

export const parseLandUseLaws = (doc: unknown): LandUseLaw[] => {
  const items = dataGoItems<LandUseLawsItems>(doc)?.item ?? []
  const laws = items.map((item) => ({
    ucode: item.UCODE ?? '',
    uname: item.UNAME ?? '',
    lawContents: item.LAW_CONTENTS ?? '',
    lawLevel: item.LAW_LEVEL ?? '',
    lawFullCd: item.LAW_FULL_CD ?? '',
  }))
  // 같은 조문이 그대로 여러 번 오는 경우가 있어(국토계획법 시행령 제83조 등) 완전히 같은 항목만 하나로 줄인다.
  return uniqWith(laws, isEqual)
}
