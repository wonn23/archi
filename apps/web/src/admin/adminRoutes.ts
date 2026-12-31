export const ADMIN_HOME = '/admin'

const tool = (path: string, label: string) => ({
  path,
  label,
  to: `${ADMIN_HOME}/${path}`,
})

export const ADMIN_TOOLS = {
  limits: tool('regulation-limit-rules', '건폐율·용적률 조례'),
  building: tool('building-ordinance-clauses', '일조·높이 조례'),
  parking: tool('parking-requirement-rules', '주차장 조례'),
  setback: tool('setback-rules', '대지 안의 공지 조례'),
  openSpace: tool('open-space-rules', '공개공지 조례'),
  buildingUse: tool('building-use-rules', '건물 용도 기준'),
  ruleSets: tool('rule-sets', '규칙 검수'),
  changes: tool('legal-changes', '법령 개정'),
}

export const RULE_TABS = [
  {...ADMIN_TOOLS.limits, label: '건폐율·용적률'},
  {...ADMIN_TOOLS.building, label: '일조·높이'},
  {...ADMIN_TOOLS.parking, label: '부설주차장'},
  {...ADMIN_TOOLS.setback, label: '대지 안의 공지'},
  {...ADMIN_TOOLS.openSpace, label: '공개공지'},
  {...ADMIN_TOOLS.buildingUse, label: '건물 용도'},
]

export const ruleSetDetailPath = (id: string) =>
  `${ADMIN_TOOLS.ruleSets.to}/${encodeURIComponent(id)}`

export const sourceReviewPath = (id: string, source: string) =>
  ruleSetDetailPath(id) + '?' + new URLSearchParams({source})
