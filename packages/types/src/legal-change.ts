import type {
  ProvisionRevisionResult,
  RegulationLimitMetric,
} from './regulation-limit.ts'

/** 법령·조례 개정에서 조문 하나가 바뀐 종류. */
export type LegalChangeKind = '추가' | '수정' | '삭제'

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
  article: string // 조·항·호·목·별표
  kind: LegalChangeKind
}

/** 개정 때문에 수치를 다시 확인해야 하는 건폐율·용적률 규칙. */
export interface LegalChangeRule {
  ruleId: string
  jurisdiction: string
  metric: RegulationLimitMetric
  zoningDistrict: string
  /** 지금 규칙의 수치. 개정에 맞춰 자동으로 바뀌지 않는다 */
  maxPercent: string
  sourceArticle: string
  result: Extract<ProvisionRevisionResult, '변경됨' | '삭제됨' | '폐지됨'>
  /** 규칙의 근거 조문과 그 상위·하위 조문 가운데 바뀐 것. 폐지됐으면 빈 배열 */
  changedArticles: string[]
}

/** 법령·조례의 새 버전 하나와 그 때문에 다시 확인할 규칙. */
export interface LegalChange {
  id: string
  documentName: string
  /** 조례를 정한 지자체. 법령이면 null */
  localGovernmentName: string | null
  previousEffectiveFrom: string // YYYY-MM-DD
  effectiveFrom: string // YYYY-MM-DD
  /** 아직 시행되지 않았는지 */
  isUpcoming: boolean
  /** 새 버전이 폐지인지. 폐지면 effectiveFrom이 폐지 시행일이고 articles는 비어 있다 */
  isAbolished: boolean
  sourceUrl: string
  detectedAt: string // ISO 8601
  /** 바뀐 조문. 통째로 추가·삭제된 조문의 아래 항·호·목은 넣지 않는다 */
  articles: LegalChangedArticle[]
  rules: LegalChangeRule[]
  /** 근거 조문과 연결되지 않아 영향을 자동으로 확인하지 못한 규칙 수 */
  unlinkedRuleCount: number
}

export interface LegalChanges {
  /** 아직 확인한 적이 없으면 null */
  lastCheck: LegalCheck | null
  /** 마지막으로 끝까지 확인한 일시. 없으면 null */
  lastFinishedAt: string | null
  /** 마지막 슬랙 전송이 실패했으면 오류 종류. 성공했거나 보낸 적이 없으면 null */
  slackFailure: string | null
  /** 재확인이 필요한 규칙 수. 여러 개정에 걸린 규칙도 한 번만 센다 */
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
