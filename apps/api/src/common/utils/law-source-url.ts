// 법제처 원문 페이지 주소. 응답의 상세링크에는 인증키(OC)가 들어 있어 쓰지 않고 번호로 만든다

const LAW_PAGE_URL = 'https://www.law.go.kr/LSW'

/** 법령 원문. 시행일자(YYYYMMDD)까지 있어야 그 버전이 열린다. */
export const lawSourceUrl = (
  lawSerialNo: string,
  effectiveDate: string,
): string =>
  `${LAW_PAGE_URL}/lsInfoP.do?lsiSeq=${lawSerialNo}&efYd=${effectiveDate}`

/** 자치법규 원문. */
export const ordinanceSourceUrl = (ordinanceSerialNo: string): string =>
  `${LAW_PAGE_URL}/ordinInfoP.do?ordinSeq=${ordinanceSerialNo}`

/** 행정규칙 원문. */
export const administrativeRuleSourceUrl = (
  administrativeRuleSerialNo: string,
): string =>
  `${LAW_PAGE_URL}/admRulInfoP.do?admRulSeq=${administrativeRuleSerialNo}`

/** 법령해석례 원문. */
export const interpretationSourceUrl = (interpretationId: string): string =>
  `${LAW_PAGE_URL}/expcInfoP.do?expcSeq=${interpretationId}`
