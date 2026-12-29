export interface LegalReviewRequest extends ReviewConditions {
  action: '신축'
  asOf: string | null
  jurisdiction: string | null
  zones: string[] | null
  uses: string[] | null
  parcel?: string | null
  address?: string | null
  siteM2?: number | null
  buildingM2?: number | null
  grossM2?: number | null
  farAreaM2?: number | null
  zoneAreasM2?: number[] | null
  sharedM2?: number | null
  eventDate?: string | null
  districtPlan?: string | null
  notice?: string | null
  size?: string | null
  previousRunId?: string | null
  changeReason?: string | null
  nodeBudget?: number
}
export type ReviewRole = '필수' | '조건' | '예외' | '참고'
export interface ReviewEvidence {
  ref: string
  role: ReviewRole
  state: '위치확인' | '미확인' | '미완료'
  title: string | null
  path: string
  serial: string | null
  effective: string | null
  jurisdiction: string | null
  fragmentId: number | null
  unitId: number | null
  editionId: number | null
  contentHash: string | null
  excerpt: string | null
  url: string | null
  reason: string
  needed: string
  nextQuestion: string
}
export interface ReviewRelation {
  id: string
  src: string
  target: string
  kind: string
  note: string
  state: '위치확인' | '미확인' | '순환' | '미완료'
}
export interface ReviewBranch {
  key: string
  zone: string | null
  use: string | null
  status: '미확인' | '미완료'
  row: string | null
  ruleId: number | null
  evidence: ReviewEvidence[]
  requests: {src: string; target: string; reason: string}[]
  relations: ReviewRelation[]
}
export interface ReviewTopic {
  code: string
  version: number
  label: string
  support: '후보' | '조건부' | '직접 검색만'
  applicability: '미확인'
  verdict: '보류'
  inputs: string[]
  question: string
  reason: string
  nextCheck: string
  branches: ReviewBranch[]
}
export interface LegalReviewResponse {
  supplement?: ReviewSupplement
  runId: string
  previousRunId: string | null
  changeReason: string | null
  generationId: number
  knownAt: string
  sourceKnownAt: string
  version: string
  catalog: string
  asOf: string | null
  jurisdiction: string | null
  registrationComplete: boolean
  complete: false
  directOnly: boolean
  items: ReviewTopic[]
  routes: ReviewBranch[]
  questions: string[]
  unknownBranches: string[]
  unknownInputs: string[]
  impacted: string[]
  pendingPaths: {key: string; reason: string; nextQuestion: string}[]
  progress: {
    visited: number
    confirmed: number
    unresolved: number
    remaining: number
  }
  automaticComparison: false
}

export interface HistoryRequest {
  input: LegalReviewRequest
  projectKey?: string | null
}
export interface HistorySnapshot {
  runId: string
  projectKey: string | null
  temporaryKey: string | null
  expiresAt: string | null
  createdAt: string
  knownAt: string
  generationId: number
  asOf: string | null
  catalog: string
  catalogHash: string
  engine: string
  input: LegalReviewRequest
  inputDigest: string
  versions: Record<string, number>
  holdDigest: string
  holdCount: number
  state: '시작' | '중단' | '저장완료'
  resumable: boolean
  step: number
  result: LegalReviewResponse | null
}
export interface HistoryExport {
  supplement?: ReviewSupplement
  runId: string
  rows: {runId: string; topic: string; branch: string; ground: ReviewEvidence}[]
}

export interface ReviewConditions {
  buildingFloors?: number | null
  unitsOnFloor?: number | null
  useAreaM2?: number | null
  useLivingM2?: number | null
  requiredWidthM?: number | null
  deadEndLengthM?: number | null
  secondWidthM?: number | null
  cornerAngle?: number | null
  frontageM?: number | null
  automaticPlant?: boolean | null
  automaticSuppression?: boolean | null
  factoryCertified?: boolean | null
  unmanned?: boolean | null
  firstThreeUses?: boolean | null
  fireCompartment?: boolean | null
  openCorridor?: boolean | null
  centerLine?: boolean | null
  deadEnd?: boolean | null
  terrainNotice?: boolean | null
  township?: boolean | null
  urban?: boolean | null
  corner?: boolean | null
  frontageException?: boolean | null
  finalNotice?: boolean | null
  transitionChecked?: boolean | null
  eventType?: string | null
  repealSource?: string | null
  successorKey?: string | null
  residualSource?: string | null
  lineNumber?: string | null
  repealDate?: string | null
  lineDate?: string | null

  refugeFloor?: boolean | null
  walkingDistanceM?: number | null
  actualRoute?: boolean | null
  basement?: boolean | null
  floorNumber?: number | null
  floorUse?: string | null
  livingAreaM2?: number | null
  fireStructure?: boolean | null
  factoryException?: boolean | null
  stairCases?: ('해당' | '비해당' | '미확인')[] | null
  legalRoad?: boolean | null
  roadWidthM?: number | null
  roadBoundary?: boolean | null
  oppositeTerrain?: '평지' | '경사지' | '하천' | '철도' | '기타' | null
  designatedLine?: boolean | null
  lineNotice?: boolean | null
  lineDrawing?: boolean | null
  repeal?:
    | '무대체폐지'
    | '후속미확보'
    | '구법검토'
    | '잔존근거'
    | '이동'
    | '분할'
    | '번호재사용'
    | null
}
export interface ReviewCheck {
  topic: '직통계단' | '도로' | '폐지' | '판본관계'
  condition: string
  reason: string
  question: string
  status: '보류'
  refs: string[]
}
export interface ReviewLink {
  previous: ReviewEvidence
  current: ReviewEvidence
  relation: '대조후보'
  reason: string
}
export interface UpdateScope {
  scope: string
  topic: string | null
  lastFailureAt: string | null
  lastAttemptAt: string | null
  lastSuccessAt: string | null
  failure: string | null
  retryAt: string | null
  retries: number | null
  state: '미확인' | '전량성공' | '실패' | '재시도대기'
  holds: {key: string; epoch: number; reason: string}[]
}
export interface ReviewFreshness {
  enabled: boolean
  schedule: string
  scheduleRegistered?: boolean
  generationId: number | null
  publishedAt: string | null
  scopes: UpdateScope[]
}
export interface ReviewSupplement {
  checks: ReviewCheck[]
  links: ReviewLink[]
  pendingLinks?: ReviewRelation[]
  freshness: ReviewFreshness
  modelNotice: string | null
}
