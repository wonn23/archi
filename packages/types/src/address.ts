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
  /** 전체 도로명주소(참고항목 포함). */
  roadAddr: string
  /** 참고항목을 뺀 도로명주소. */
  roadAddrPart1: string
  /** 도로명주소의 참고항목. 예: "(삼성동, ○○아파트)" */
  roadAddrPart2?: string
  /** 지번주소. */
  jibunAddr: string
  /** 영문 도로명주소. */
  engAddr: string
  /** 우편번호(5자리). */
  zipNo: string
  /** 행정구역코드(법정동코드 10자리). PNU의 앞 10자리가 된다. */
  admCd: string
  /** 도로명코드(12자리). */
  rnMgtSn: string
  /** 건물관리번호(25자리). 건물마다 고유해 목록의 key로 쓴다. */
  bdMgtSn: string
  /** 상세건물명 목록. 예: 동 이름을 쉼표로 이어 붙인 값. */
  detBdNmList?: string
  /** 건물명. */
  bdNm?: string
  /** 공동주택 여부. "1" 공동주택, "0" 공동주택 아님. */
  bdKdcd: string
  /** 시도명. */
  siNm: string
  /** 시군구명. */
  sggNm: string
  /** 법정 읍면동명. */
  emdNm: string
  /** 법정리명. 리가 없는 지역은 빈 문자열. */
  liNm: string
  /** 도로명. */
  rn: string
  /** 지하 여부. "0" 지상, "1" 지하. */
  udrtYn: string
  /** 건물번호의 본번. */
  buldMnnm: string
  /** 건물번호의 부번. 없으면 "0". */
  buldSlno: string
  /** 산 여부. "0" 대지, "1" 산. */
  mtYn: string
  /** 지번의 본번(번지). */
  lnbrMnnm: string
  /** 지번의 부번(호). 없으면 "0". */
  lnbrSlno: string
  /** "0" 현행 주소에서 검색됨, "1" 검색어가 변동 전 주소와 일치해 검색됨. */
  hstryYn: string
  /** 관련 지번. 이 건물에 딸린 다른 지번들(addInfoYn이 "Y"일 때). */
  relJibun?: string
  /** 관할 주민센터(행정동) 이름. 참고용이다(addInfoYn이 "Y"일 때). */
  hemdNm?: string
  /** 필지고유번호(19자리). juso.go.kr 응답에는 없고 api 서버가 admCd·mtYn·지번으로 만든다. */
  pnu: string
}

/** juso.go.kr 주소 검색 API 응답(POST /api/addresses). */
export interface JusoSearchResult {
  totalCount: number
  currentPage: number
  countPerPage: number
  items: JusoSearchItem[]
}
