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
  lawContents: string // 법령 내용(조문 제목, 본문이 있으면 본문까지)
  lawLevel: string // 법령 내용 표기 순서(0 조, 1 항, 2 호, 3 목)
  lawFullCd: string // 법령 내용 코드
}
