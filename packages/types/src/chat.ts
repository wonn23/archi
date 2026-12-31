/** 대지 검토에서 입력한 건축계획. 입력하지 않은 값은 보내지 않는다. 면적의 단위는 ㎡ */
export interface ChatPlan {
  buildingUse?: string
  groundFloors?: number
  siteArea?: number
  buildingArea?: number
  grossFloorArea?: number
  floorAreaForFar?: number
  parkingFloorArea?: number
}

/** 법규 질문. 대지의 PNU로 관할 조례와 용도지역을 찾는다. */
export interface ChatRequest {
  question: string
  pnu: string
  plan?: ChatPlan
}

/** 답변이 근거로 든 조문이나 별표 */
export interface ChatSource {
  /** 답변 글의 [1] 같은 표시와 같은 번호 */
  number: number
  lawName: string
  /** 조·별표 번호. 예: 제85조, 별표 1 */
  path: string
  title: string
  /** AI에 보낸 조문 글 */
  content: string
  sourceUrl: string
}

export interface ChatAnswer {
  answer: string
  /** 답변에 번호가 적힌 근거만. 비어 있으면 근거를 들지 못한 답변이다 */
  sources: ChatSource[]
  /** 답변에 적혔지만 AI에 보낸 조문에는 없는 조·별표 번호. AI가 지어냈을 수 있다 */
  unverifiedReferences: string[]
  /** 질문과 함께 AI에 알려 준 대지와 건축계획. 예: 용도지역: 제2종일반주거지역 */
  siteFacts: string[]
  /** 답변을 만든 모델 */
  model: string
}
