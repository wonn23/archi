export interface Address {
  id: string
  roadAddress: string
  jibunAddress: string
  zipCode: string
  buildingName: string
  pnu: string | null
}

/** GET /api/addresses 응답. */
export interface AddressSearchResult {
  total: number
  items: Address[]
}

/** 주소 검색 팝업 결과 페이지(POST /api/addresses/popup)가 연 창에 postMessage로 보내는 값. */
export interface JusoPopupMessage {
  type: 'archi:juso-popup'
  address: Address
}
