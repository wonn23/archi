import type {BuildingOrdinanceClauseRow} from '@archi/types'

export const clauseFields = [
  {key: 'jurisdiction', label: '지자체'},
  {key: 'metric', label: '제한 항목'},
  {key: 'verificationStatus', label: '검증 상태'},
  {key: 'kind', label: '종류'},
  {key: 'obligation', label: '의무'},
  {key: 'extractedBy', label: '추출 방식'},
] as const

type ClauseField = (typeof clauseFields)[number]['key']
export type ClauseFilters = Partial<Record<ClauseField, string[]>> & {
  onlyRepealed?: boolean
}

const labels: Record<string, string> = {
  원문대조: '원문 대조',
  적용대상: '적용 대상',
  적용제외: '적용 제외',
  조건부한도: '조건부 한도',
  정북일조이격: '정북 일조 이격',
  최고높이: '최고 높이',
  최저높이: '최저 높이',
  최저층수: '최저 층수',
  최고층수: '최고 층수',
  맞벽층수: '맞벽 층수',
  가로구역최고높이: '가로구역 최고 높이',
  채광창이격: '채광창 이격',
  채광높이비율: '채광 높이 비율',
  높이완화: '높이 완화',
}

export const clauseLabel = (value: string) => labels[value] ?? value

const normalize = (text: string) => text.replace(/\s/g, '').toLowerCase()

export const matchesClauseOption = (
  input: string,
  option?: {value: string},
) => {
  if (!option) return false
  const {value} = option
  return normalize(value).includes(normalize(input))
}

export const filterClauses = (
  clauses: BuildingOrdinanceClauseRow[],
  filters: ClauseFilters,
) => {
  const {onlyRepealed} = filters
  return clauses.filter((clause) => {
    const {citesRepealedProvision} = clause
    if (onlyRepealed && !citesRepealedProvision) return false
    return clauseFields.every(({key}) => {
      const values = filters[key]
      return !values?.length || values.includes(clause[key])
    })
  })
}
