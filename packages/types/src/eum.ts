/** 토지이음(eum.go.kr) API 응답을 JSON으로 통일한 목록. 페이지가 없는 조회는 pageNo·totalPages가 없다. */
export interface EumList<T> {
  totalCount: number
  pageNo?: number
  totalPages?: number
  items: T[]
}

/** 지역·지구 코드 조회 요청(GET /api/eum/zones). */
export interface EumZonesQuery {
  /** 시군구코드(5자리). */
  areaCd: string
  /** 지역지구명 검색어(예: 주거지역). 없으면 전체. */
  uname?: string
}

/** 지역·지구 한 건. */
export interface EumZone {
  ucode: string // 지역지구코드
  uname: string // 지역지구명
  lawCode: string // 법률코드
  lawName: string // 법률명
}

/** 토지이용규제 법령정보 조회 요청(GET /api/eum/laws). */
export interface EumLawsQuery {
  /** 시군구코드(5자리). */
  areaCd: string
  /** 지역지구코드 목록. */
  ucodeList: string[]
}

/** 지역지구에 토지이용규제를 하는 법령 내용 한 건. */
export interface EumLaw {
  ucode: string // 지역지구코드
  uname: string // 지역지구명
  lawContents: string // 법령 내용(조문 제목 또는 본문)
  lawLevel: number // 법령 내용 표기 순서(0 조, 1 항, 2 호, 3 목)
  lawFullCode: string // 법령 내용 코드
}

/** 토지이용행위명 조회 요청(GET /api/eum/land-use-names). */
export interface EumLandUseNamesQuery {
  /** 토지이용행위명 검색어(예: 단독주택). */
  landUseNm: string
  /** 페이지 번호. 한 페이지에 10건. 기본 1. */
  pageNo?: number
}

/** 토지이용행위 한 건. */
export interface EumLandUseName {
  lunNm: string // 토지이용행위명
  lunCd: string // 토지이용행위코드
  rowNo: number // 조회 순번
}

/** 토지이용규제 행위제한정보 조회 요청(GET /api/eum/regulations). 토지이용행위명과 토지이용코드 중 하나를 넣는다. */
export interface EumRegulationsQuery {
  /** 시군구코드(5자리). */
  areaCd: string
  /** 지역지구코드 목록. */
  ucodeList: string[]
  /** 토지이용행위명. lunCds가 없을 때 필수. */
  landUseNm?: string
  /** 토지이용행위코드 목록(토지이용행위명 조회의 lunCd). 있으면 landUseNm보다 우선한다. */
  lunCds?: string[]
}

/** 행위(건축 등)에 딸린 토지이용정보. */
export interface EumRegulationLandUse {
  name: string // 토지이용명
  refLaws: string[] // 참조 법령조항
  definition: string // 정의 및 참조사항
}

/** 행위(건축 등) 하나의 가능여부. */
export interface EumRegulationAct {
  actName: string // 행위
  regulation: string // 가능여부
  /** 조건·제한 예외사항 문장. 번호로 찾지 못한 조건은 '(조건 번호 N)'으로 남긴다. */
  conditions: string[]
  landUses: EumRegulationLandUse[]
}

/** 지역지구 하나의 행위제한. */
export interface EumRegulation {
  ucode: string // 지역지구코드
  uname: string // 지역지구명
  refLawCode: string // 지역지구 법령코드
  refLawName: string // 지역지구 법령명
  acts: EumRegulationAct[]
}

/** 고시정보 조회 요청(GET /api/eum/notices). */
export interface EumNoticesQuery {
  /** 시군구코드(5자리). */
  areaCd: string
  /** 조회 시작일(YYYYMMDD). */
  startDt: string
  /** 조회 종료일(YYYYMMDD). */
  endDt: string
  /** 페이지 번호. 한 페이지에 10건. 기본 1. */
  pageNo?: number
}

/** 고시 한 건. */
export interface EumNotice {
  title: string // 고시제목
  agency: string // 담당기관
  noticeDate: string // 고시일(YYYY-MM-DD)
  registeredAt: string // 등록일시
  link: string // 상세 URL
  summary: string // 일부 내용
}

/** 개발 인허가 목록 조회 요청(GET /api/eum/dev-permits). */
export interface EumDevPermitsQuery {
  /** 시군구코드(5자리). */
  areaCd: string
  /** 허가일자(YYYYMMDD). */
  prmisnDe: string
  /** 페이지 번호. 한 페이지에 30건. 기본 1. */
  pageNo?: number
}

/** 개발 인허가 한 건. */
export interface EumDevPermit {
  no: number // 순번
  pnu: string // 지번고유번호
  location: string // 위치명
  landCategory: string // 지목명
  areaM2: number // 면적(㎡)
  zoneName: string // 용도지역명
  districtName: string // 용도지구명
  localGovCode: string // 지자체코드
  localGovName: string // 지자체명
  actCode: string // 개발행위코드
  actName: string // 개발행위명
  mainActCode: string // 대표개발행위코드
  mainActName: string // 대표개발행위명
  requestedDate: string // 신청일자(YYYYMMDD)
  permittedDate: string // 허가일자(YYYYMMDD)
  purpose: string // 개발행위목적
}
