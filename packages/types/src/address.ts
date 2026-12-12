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
