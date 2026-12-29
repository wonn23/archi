import type {
  BuildingOrdinanceClauseKind,
  RegulationRuleVerificationStatus,
} from './regulation-limit.ts'

/** 층수·높이 관련 조문 조회 요청(GET /api/height-regulations). */
export interface HeightRegulationsQuery {
  /** 필지고유번호(19자리) */
  pnu: string
}

/**
 * 조문이 다루는 내용.
 * STREET_BLOCK 가로구역별 높이 제한, SUNLIGHT 일조·채광·인동 등 확보를 위한 높이 제한,
 * HEIGHT_FLOOR 그 밖의 높이·층수 제한, RELAXATION 높이 제한 완화, SPECIAL 높이 제한 특례,
 * RELATED 제목에는 없지만 본문이 높이 제한 조문을 인용한 조
 */
export type HeightArticleTopic =
  | 'STREET_BLOCK'
  | 'SUNLIGHT'
  | 'HEIGHT_FLOOR'
  | 'RELAXATION'
  | 'SPECIAL'
  | 'RELATED'

/** 조문을 정한 단계. 법률 LAW, 시행령 DECREE, 조례 ORDINANCE */
export type HeightArticleSource = 'LAW' | 'DECREE' | 'ORDINANCE'

/** 층수·높이와 관련해 찾은 조문 하나. */
export interface HeightRegulationArticle {
  source: HeightArticleSource
  /** 법령명·조례명 */
  title: string
  /** 조 번호(예: '제33조', '제59조의2') */
  article: string
  /** 조 제목(예: '가로구역별 건축물 높이 제한') */
  articleTitle: string
  /** 조문 본문(항·호 포함). 원문 그대로 둔다. */
  text: string
  topic: HeightArticleTopic
  /** 이 조문을 찾은 이유(예: '조 제목에 "높이" 포함') */
  matchedBy: string[]
  /** 법제처에서 지금 받지 못해 저장해 둔 조문을 쓴 경우, 그 조문을 받은 날짜(YYYY-MM-DD). 지금 받은 조문이면 null */
  storedAt: string | null
}

/** 미리 모아 둔 조례 조문(building_ordinance_clause) 가운데 대지의 지자체·용도지역·지구에 맞는 것. */
export interface HeightRegulationClause {
  id: string
  /** 조례명 */
  title: string
  promulgationNo: string
  /** 이 조문을 확인한 조례 버전의 시행일(YYYY-MM-DD) */
  effectiveFrom: string
  /** 조·항·호 또는 별표(예: '제42조제1호', '별표 3') */
  article: string
  /** 제한 항목(예: '최고층수', '최고높이', '높이완화') */
  metric: string
  /** 조문의 종류. '조건부한도'는 조건이 맞을 때만 적용한다 */
  kind: BuildingOrdinanceClauseKind
  /** 조문이 정한 층수 상한(10진 문자열). 정하지 않았으면 null */
  maxFloors: string | null
  /** 조문이 정한 높이 상한(m, 10진 문자열). 정하지 않았으면 null */
  maxHeightM: string | null
  text: string
  sourceUrl: string
  /** 검증 상태. '초안'은 사람이 원문과 대조하기 전이다. */
  verificationStatus: RegulationRuleVerificationStatus
  /** 이 대지에 맞는다고 본 이유(예: '대지의 용도지역: 제1종일반주거지역') */
  matchedBy: string[]
  /** 조문을 모을 때 남긴 말 */
  note: string | null
}

/** 대지에 관련된 층수·높이 조문 조회 응답. 조문을 찾아 보여 줄 뿐 적용 여부와 적합 판정은 하지 않는다. */
export interface HeightRegulations {
  pnu: string
  /** 법정동명. 못 가져오면 null */
  address: string | null
  /** 조례를 찾은 지자체. 찾지 못하면 null */
  jurisdiction: string | null
  /** 찾은 건축 조례의 이름·시행일(YYYY-MM-DD)·공포번호. 찾지 못하면 null */
  ordinance: {
    title: string
    effectiveFrom: string
    promulgationNo: string
  } | null
  /** 건축법·시행령에서 찾은 층수·높이 조문 */
  laws: HeightRegulationArticle[]
  /** 건축 조례에서 찾은 층수·높이 조문(조 번호 순) */
  ordinanceArticles: HeightRegulationArticle[]
  /** 미리 모아 둔 조례 조문 중 대지에 맞는 것. ordinanceArticles에 이미 있는 조는 뺀다. */
  collectedClauses: HeightRegulationClause[]
  /** 이번에 받지 못한 것. 비어 있지 않으면 일부 조문이 빠졌거나 저장해 둔 조문이다. */
  failures: string[]
  /** 공포·시행 순서가 엇갈려 조례 원문 대조가 필요한 경우에만 제공한다. 기존 notes에도 같은 문장이 있다. */
  ordinanceReviewNote?: string
  /** 찾지 못한 것·확인이 필요한 것과 조문 검색 범위 */
  notes: string[]
  /** 사람이 원문과 대조하지 않은 초안 규칙을 썼는지. 없으면 알 수 없다 */
  usesDraftRules?: boolean
}
