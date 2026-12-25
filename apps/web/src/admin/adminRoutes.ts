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
  changes: tool('legal-changes', '법령 개정'),
}
