/** 토지이용규제 법령정보 조회 요청(POST /api/land-use-laws). */
export interface LandUseLawsQuery {
  /** 시군구코드(5자리). PNU 앞 5자리. */
  areaCd: string
  /** 지역지구코드 목록. 토지이용계획 조회(LandUsePlan)의 prposAreaDstrcCode. */
  ucodeList: string[]
}

/** 지역지구에 토지이용규제를 하는 법령 내용 한 건. 법률·시행령·시행규칙과 해당 시군구 조례가 섞여 온다. */
export interface LandUseLaw {
  ucode: string // 지역지구코드
  uname: string // 지역지구명
  lawContents: string // 법령 내용. 조·항·호·목이 한 건씩이다.
  lawLevel: string // 법령 내용 표기 순서(0 법령명과 조 번호, 1 조·별표 제목, 2 항, 3 호, 4 목, 5 목의 하위)
  lawFullCd: string // 법령 내용 코드
}

/** 토지이용규제 행위제한정보 조회 요청(POST /api/land-use-regulations). */
export interface LandUseRegulationsQuery {
  /** 시군구코드(5자리). PNU 앞 5자리. */
  areaCd: string
  /** 지역지구코드 목록. 토지이용계획 조회(LandUsePlan)의 prposAreaDstrcCode. */
  ucodeList: string[]
  /** 토지이용행위명. 토지이용행위 검색(LandUseActivity)의 lunNm과 정확히 같아야 한다. */
  landUseNm: string
}

/** 지역지구 하나에서 토지이용행위의 가능여부. */
export interface LandUseRegulation {
  ucode: string // 지역지구코드
  uname: string // 지역지구명
  ucodeRefLawCd: string // 지역지구 법령코드
  ucodeRefLawNm?: string // 지역지구 지정 근거 법령. 오지 않는 지역지구도 있다.
  /** 행위별 가능여부. 이 지역지구에 해당 토지이용행위의 규제 정보가 없으면 빈 배열이다. */
  acts: LandUseAct[]
}

/** 행위(건축 등) 하나의 가능여부. */
export interface LandUseAct {
  actNm: string // 행위(건축 등)
  regNm: string // 가능여부(가능, 금지 등)
  /** 조건·제한·예외사항 내용 */
  conditions: string[]
  /** 이 행위에 해당하는 토지이용 */
  landUses: LandUseInfo[]
}

/** 토지이용 하나의 정의와 참조 법령. */
export interface LandUseInfo {
  nodeDesc: string // 토지이용명
  refLaws: string[] // 참조 법령조항
  defRef?: string // 정의 및 참조사항
}

/** 토지이용행위 검색 요청(POST /api/land-use-activities). */
export interface LandUseActivitiesQuery {
  /** 토지이용행위명. 이 글자가 들어간 행위명을 모두 찾는다. */
  landUseNm: string
}

/** 토지이용행위 한 건. 행위제한정보 조회의 landUseNm으로 쓴다. */
export interface LandUseActivity {
  lunNm: string // 토지이용행위명
  lunCd: string // 토지이용행위코드
}
