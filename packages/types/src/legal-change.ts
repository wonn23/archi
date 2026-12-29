/** 법령·조례 개정에서 조문 하나가 바뀐 종류. */
export type LegalChangeKind = '추가' | '수정' | '삭제'

/** 규칙 묶음의 종류. */
export type LegalChangeRuleType =
  | '건폐율용적률'
  | '높이제한'
  | '건물용도'
  | '대지안의공지'
  | '공개공지'
  | '부설주차장'

/** 확인하지 못한 법령·조례. */
export interface LegalCheckFailure {
  target: string // 법령·조례 이름
  reason: string // 오류 종류
}

/** 매일 하는 개정 확인의 가장 최근 결과. */
export interface LegalCheck {
  startedAt: string // ISO 8601
  /** 끝까지 확인한 일시. 중간에 멈췄으면 null */
  finishedAt: string | null
  checkedCount: number
  newVersionCount: number
  failures: LegalCheckFailure[]
}

/** 바뀐 조문의 위치와 종류. */
export interface LegalChangedArticle {
  article: string // 조·별표
  kind: LegalChangeKind
}

/** 개정 때문에 다시 확인해야 하는 규칙 묶음. 한 지역의 한 종류 규칙이 한 묶음이다. */
export interface LegalChangeRule {
  ruleSetId: string
  type: LegalChangeRuleType
  jurisdiction: string
  /** 묶음에 든 규칙 수. 값은 개정에 맞춰 자동으로 바뀌지 않는다 */
  ruleCount: number
  /** 묶음을 만들 때 대조한 조문. 예: 김천시 건축 조례 제34조 */
  sourceArticles: string[]
  /** 연계변경은 근거 조문은 그대로지만 그것을 위임하거나 인용으로 이어진 조문이 바뀐 것이다 */
  result: '변경됨' | '삭제됨' | '폐지됨' | '연계변경'
  /** 이 묶음을 다시 확인하게 한 조문 */
  changedArticles: string[]
}

/** 개정을 보고 규칙 묶음을 처리한 결과. 영향없음: 계속 씀, 교체함: 개정 시행일부터 쓰지 않음 */
export type LegalChangeDecisionResult = '영향없음' | '교체함'

/** 이미 처리한 규칙 묶음 */
export interface LegalChangeHandledRule {
  ruleSetId: string
  type: LegalChangeRuleType
  jurisdiction: string
  status: LegalChangeDecisionResult
  doneBy: string
  doneAt: string // ISO 8601
  note: string | null
}

/** 재확인할 규칙 묶음을 처리하거나 '대기'로 되돌린다. */
export interface LegalChangeDecision {
  status: LegalChangeDecisionResult | '대기'
  doneBy: string
  note?: string
}

/** 법령·조례의 새 버전 하나와 그 때문에 다시 확인할 규칙. */
export interface LegalChange {
  id: string
  documentName: string
  /** 이번에 이름이 바뀌었으면 옛 이름. 아니면 null */
  previousName: string | null
  /** 조례를 정한 지자체. 법령이면 null */
  localGovernmentName: string | null
  previousEffectiveFrom: string // YYYY-MM-DD
  promulgatedDate: string // YYYY-MM-DD
  effectiveFrom: string // YYYY-MM-DD
  /** 아직 시행되지 않았는지 */
  isUpcoming: boolean
  /** 새 버전이 폐지인지. 폐지면 effectiveFrom이 폐지 시행일이고 articles는 비어 있다 */
  isAbolished: boolean
  sourceUrl: string
  detectedAt: string // ISO 8601
  /** 바뀐 조와 별표. 부칙은 넣지 않는다 */
  articles: LegalChangedArticle[]
  /** 아직 처리하지 않은 것만 */
  rules: LegalChangeRule[]
  handledRules: LegalChangeHandledRule[]
}

export interface LegalChanges {
  /** 아직 확인한 적이 없으면 null */
  lastCheck: LegalCheck | null
  /** 마지막으로 끝까지 확인한 일시. 없으면 null */
  lastFinishedAt: string | null
  /** 마지막 슬랙 전송이 실패했으면 오류 종류. 성공했거나 보낸 적이 없으면 null */
  slackFailure: string | null
  /** 재확인이 필요한 규칙 묶음 수. 여러 개정에 걸린 묶음도 한 번만 센다 */
  reviewRuleCount: number
  /** 재확인할 규칙이 있는 개정이 먼저, 그 안에서는 시행일이 늦은 것이 먼저 */
  changes: LegalChange[]
}

/** 바뀐 조문 하나의 옛 글과 새 글. */
export interface LegalChangeArticleText extends LegalChangedArticle {
  previousText: string | null // 추가된 조문이면 null
  currentText: string | null // 삭제된 조문이면 null
}

export interface LegalChangeDetail {
  id: string
  articles: LegalChangeArticleText[]
}
