export interface RuleCandidate {
  ruleId: number
  sourceId: number
  revision: number
  metric: '건폐율' | '용적률'
  zone: string
  status: '검수대기'
  engine: string
  condition: string | null
  grounds: {
    role: string
    path: string
    title: string
    serial: string
    effective: string | null
    digest: string
  }[]
}
export interface RuleChange {
  changeKey: string
  title: string
  previousSerial: string
  serial: string
  effective: string
  epoch: number
  scope: string
  phase: '시행예정' | '재검수' | '시점미정'
}
export interface LegalRuleStatus {
  status: '보류'
  automaticComparison: false
  comparison: null
  approved: false
  checkedAt: string
  generationId: number | null
  catalog: string
  reasons: string[]
  nextCheck: string
  candidates: RuleCandidate[]
  changes: RuleChange[]
}
