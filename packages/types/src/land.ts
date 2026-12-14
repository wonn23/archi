/** 토지특성 조회 요청(POST /api/land-characteristics). */
export interface LandCharacteristicsQuery {
  /** 필지고유번호(19자리) */
  pnu: string
  /** 기준연도(YYYY). 없으면 가장 최근 연도의 기록을 돌려준다. */
  stdrYear?: string
}

/** 브이월드 토지특성 한 건. 조회 응답(POST /api/land-characteristics). 브이월드는 숫자도 문자열로 보낸다. */
export interface LandCharacteristic {
  pnu: string
  ladSn: string // 토지일련번호
  ldCode: string // 법정동코드
  ldCodeNm: string // 법정동명
  regstrSeCode: string // 대장구분코드
  regstrSeCodeNm: string // 대장구분명
  mnnmSlno: string // 지번
  stdrYear: string // 기준연도
  stdrMt: string // 기준월
  lndcgrCode: string // 지목코드
  lndcgrCodeNm: string // 지목명
  lndpclAr: string // 토지면적(㎡)
  prposArea1: string // 용도지역코드1
  prposArea1Nm: string // 용도지역명1
  prposArea2: string // 용도지역코드2
  prposArea2Nm: string // 용도지역명2
  ladUseSittn: string // 토지이용상황코드
  ladUseSittnNm: string // 토지이용상황명
  tpgrphHgCode: string // 지형높이코드
  tpgrphHgCodeNm: string // 지형높이명
  tpgrphFrmCode: string // 지형형상코드
  tpgrphFrmCodeNm: string // 지형형상명
  roadSideCode: string // 도로접면코드
  roadSideCodeNm: string // 도로접면명
  pblntfPclnd: string // 공시지가(원/㎡)
  lastUpdtDt: string // 데이터기준일자
}


/** 저촉여부코드. 1 포함, 2 저촉, 3 접합. */
export type LandUseConflict = '1' | '2' | '3'

/** 토지이용계획 조회 요청(POST /api/land-use-plans). */
export interface LandUsePlansQuery {
  /** 필지고유번호(19자리) */
  pnu: string
  /** 저촉여부코드. 없으면 모든 저촉여부의 계획을 돌려준다. */
  cnflcAt?: LandUseConflict
}

/** 브이월드 토지이용계획 한 건(필지에 걸린 용도지역·지구·구역 하나). 조회 응답(POST /api/land-use-plans)의 항목. */
export interface LandUsePlan {
  pnu: string
  ldCode: string // 법정동코드
  ldCodeNm: string // 법정동명
  regstrSeCode: string // 대장구분코드
  regstrSeCodeNm: string // 대장구분명
  mnnmSlno: string // 지번
  manageNo: string // 도면번호
  cnflcAt: LandUseConflict // 저촉여부코드
  cnflcAtNm: string // 저촉여부
  prposAreaDstrcCode: string // 용도지역지구코드
  prposAreaDstrcCodeNm: string // 용도지역지구명
  registDt: string // 등록일자
  lastUpdtDt: string // 데이터기준일자
}

/** 토지임야 조회 요청(POST /api/land-registers). */
export interface LandRegistersQuery {
  /** 필지고유번호(19자리) */
  pnu: string
}

/** 브이월드 토지(임야)대장 한 건. 조회 응답(POST /api/land-registers). 브이월드는 숫자도 문자열로 보낸다. */
export interface LandRegister {
  pnu: string
  ldCode: string // 법정동코드
  ldCodeNm: string // 법정동명
  mnnmSlno: string // 지번
  regstrSeCode: string // 대장구분코드
  regstrSeCodeNm: string // 대장구분명
  lndcgrCode: string // 지목코드
  lndcgrCodeNm: string // 지목명
  lndpclAr: string // 면적(㎡)
  posesnSeCode: string // 소유구분코드
  posesnSeCodeNm: string // 소유구분명
  cnrsPsnCo: string // 소유(공유)인수(명)
  ladFrtlSc: string // 축척구분코드
  ladFrtlScNm: string // 축척구분명
  lastUpdtDt: string // 데이터기준일자
}
