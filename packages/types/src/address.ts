export interface Address {
  id: string
  roadAddress: string
  jibunAddress: string
  zipCode: string
  buildingName: string
  pnu: string | null
}

/** 주소 검색 팝업 결과 페이지(POST /api/addresses/popup)가 연 창에 postMessage로 보내는 값. */
export interface JusoPopupMessage {
  type: 'archi:juso-popup'
  address: Address
}

/** juso.go.kr 주소 검색 API 요청(POST /api/addresses). */
export interface JusoSearchRequest {
  keyword: string
  currentPage?: number
  countPerPage?: number
  hstryYn?: 'Y' | 'N'
  firstSort?: 'none' | 'road' | 'location'
  addInfoYn?: 'Y' | 'N'
}

/** juso.go.kr 주소 검색 결과의 주소 하나. */
export interface JusoSearchItem {
  roadAddr: string
  roadAddrPart1: string
  roadAddrPart2?: string
  jibunAddr: string
  engAddr: string
  zipNo: string
  admCd: string
  rnMgtSn: string
  bdMgtSn: string
  detBdNmList?: string
  bdNm?: string
  bdKdcd: string
  siNm: string
  sggNm: string
  emdNm: string
  liNm: string
  rn: string
  udrtYn: string
  buldMnnm: string
  buldSlno: string
  mtYn: string
  lnbrMnnm: string
  lnbrSlno: string
  hstryYn: string
  relJibun?: string
  hemdNm?: string
}

/** juso.go.kr 주소 검색 API 응답(POST /api/addresses). */
export interface JusoSearchResult {
  totalCount: number
  currentPage: number
  countPerPage: number
  items: JusoSearchItem[]
}
