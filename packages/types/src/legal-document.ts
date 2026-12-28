/** 법규 검색 결과 한 쪽. */
export interface LegalSearchResult<T> {
  /** 모든 쪽을 합친 전체 건수 */
  totalCount: number
  items: T[]
}

/** 법령 검색 결과 한 건. 같은 법령도 시행일이 다르면 따로 나온다. */
export interface LawSummary {
  /** 법령일련번호(MST). 버전마다 다르다 */
  lawSerialNo: string
  name: string
  status: '연혁' | '시행예정' | '현행'
  /** 법률, 대통령령, 국토교통부령 등 */
  kindName: string
  ministryName: string
  promulgationNo: string
  revisionType: string
  /** YYYY-MM-DD */
  promulgationDate: string
  /** YYYY-MM-DD */
  effectiveDate: string
  /** 법제처 원문 주소 */
  sourceUrl: string
}

/** 자치법규 검색 결과 한 건. */
export interface OrdinanceSummary {
  /** 자치법규일련번호(MST). 버전마다 다르다 */
  ordinanceSerialNo: string
  name: string
  /** 조례, 규칙 등 */
  kindName: string
  localGovernmentName: string
  promulgationNo: string
  revisionType: string
  /** YYYY-MM-DD */
  promulgationDate: string
  /** YYYY-MM-DD */
  effectiveDate: string
  /** 법제처 원문 주소 */
  sourceUrl: string
}

/** 행정규칙 검색 결과 한 건. */
export interface AdministrativeRuleSummary {
  /** 행정규칙일련번호. 버전마다 다르다 */
  administrativeRuleSerialNo: string
  /** 행정규칙ID. 개정돼도 바뀌지 않는다 */
  administrativeRuleId: string
  name: string
  /** 현행, 연혁. 아직 시행하지 않은 버전도 연혁으로 온다 */
  status: string
  /** 국토교통부고시처럼 부처 이름이 붙어 있다 */
  kindName: string
  ministryName: string
  /** 발령번호(예: 2024-1066) */
  issueNo: string
  revisionType: string
  /** 발령일자. YYYY-MM-DD */
  issuedDate: string
  /** YYYY-MM-DD */
  effectiveDate: string
  /** 법제처 원문 주소 */
  sourceUrl: string
}

/** 법령해석례 검색 결과 한 건. */
export interface InterpretationSummary {
  /** 법령해석례일련번호 */
  interpretationId: string
  title: string
  /** 안건번호(예: 07-0430) */
  caseNo: string
  /** 질의기관 */
  inquirer: string
  /** 회신기관 */
  responder: string
  /** 회신일자(YYYY-MM-DD). 법제처가 주지 않으면 null */
  repliedDate: string | null
  /** 법제처 원문 주소 */
  sourceUrl: string
}

/** 본문의 한 덩어리. 글이나 그림 중 하나만 있다. */
export interface LegalBlock {
  /** 들여쓰기 단계. 조·항 0, 호 1, 목 2, 세목 3 */
  depth: number
  text: string | null
  /** 수식·그림처럼 법제처가 이미지로만 주는 내용의 주소 */
  imageUrl: string | null
}

/** 조문 하나, 또는 장·절 제목. */
export interface LegalArticle {
  /** 문서 안에서 겹치지 않는 값 */
  key: string
  /** 조 번호(예: 제2조의2). 장·절 제목이면 null */
  number: string | null
  /** 조 제목, 또는 장·절 제목 전체. 제목이 없는 조는 빈 문자열 */
  title: string
  /** 조문 시행일자(YYYY-MM-DD). 법제처가 주지 않으면(자치법규 등) null */
  effectiveDate: string | null
  /** 조문 참고자료. [전문개정 2008.10.29] 같은 신설·개정·이동 이력. 없으면 null */
  reference: string | null
  blocks: LegalBlock[]
}

/** 별표·서식 파일. */
export interface LegalAnnexFile {
  /** 파일 형식(예: PDF, HWP) */
  format: string
  url: string
}

/** 별표·서식 하나. */
export interface LegalAnnex {
  key: string
  title: string
  /** 별표 시행일자(YYYY-MM-DD). 법제처가 주지 않으면(자치법규 등) null */
  effectiveDate: string | null
  /** 별표 내용. 파일로만 제공되면 비어 있다 */
  blocks: LegalBlock[]
  files: LegalAnnexFile[]
}

/** 부칙 하나. */
export interface LegalSupplement {
  key: string
  /** 부칙 <제21413호,2026.2.27> 같은 첫 줄 */
  title: string
  blocks: LegalBlock[]
}

/** 화면에 보여 줄 수 있게 정리한 법령·자치법규 본문. */
export interface LegalDocumentContent {
  title: string
  /** 소관부처 또는 지자체 */
  organization: string
  revisionType: string
  promulgationNo: string
  /** YYYY-MM-DD */
  promulgationDate: string
  /** YYYY-MM-DD */
  effectiveDate: string
  /** 법제처 원문 주소 */
  sourceUrl: string
  articles: LegalArticle[]
  annexes: LegalAnnex[]
  /** 최근 부칙부터 */
  supplements: LegalSupplement[]
}

/** 법령해석례 본문. */
export interface InterpretationDocument extends InterpretationSummary {
  /** 질의요지 */
  question: string
  /** 회답 */
  answer: string
  /** 이유 */
  reason: string
}
