export interface LegalSearchRequest {
  query: string
  asOf: string
  jurisdiction?: string | null
  limit?: number
  cursor?: string | null
}
export interface LegalSearchItem {
  workId: number | null
  editionId: number | null
  fragmentId: number | null
  serial: string
  path: string
  title: string
  effective: string | null
  jurisdiction: string
  authority: string
  url: string
  match: string
  contentHash: string | null
  reasons: string[]
  applicability: '미검토'
  status: '효력 미확인' | '시행예정' | '연혁' | '본문 미수집' | '삭제 표시'
  partial: boolean
  scope: '검색 범위' | '관련 근거'
}
export interface LegalSearchResponse {
  modelNotice?: string | null
  generationId: number
  knownAt: string
  asOf: string
  items: LegalSearchItem[]
  missing: string[]
  suggestions: string[]
  coverage: string
  complete: boolean
  nextCursor: string | null
  error: null
}
export interface LegalSearchFailure {
  error: {code: string; retryable: boolean; message: string}
  nextCursor: null
}
