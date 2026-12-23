/**
 * 일조 조 밖의 높이·층수 조문(용도지역 층수, 경관지구 높이, 맞벽 층수, 가로구역·전용주거 높이, 높이 완화)을
 * 조례 단위로 담는 형식과 시드 변환. 값은 법제처 현행 원문에서 자동으로 읽은 초안이다.
 */
import type {BuildingOrdinanceClauseSeed, CollectedClause} from './clause'

export interface HeightOrdinance {
  jurisdiction: string
  /** 도시(군)계획 조례 또는 건축 조례 */
  ordinanceTitle: string
  officialId: string
  promulgationNo: string
  effectiveFrom: string
  clauses: CollectedClause[]
}

export const defineHeightClauses = (ordinances: HeightOrdinance[]) => ordinances

export const heightClauses = (
  ordinance: HeightOrdinance,
): BuildingOrdinanceClauseSeed[] => {
  const {clauses, ...common} = ordinance
  return clauses.map((clause) => ({
    ...common,
    ...clause,
    effectiveTo: null,
    // 높이·층수 조문은 삭제된 영 제86조제1항에 기대지 않는다
    citesRepealedProvision: false,
    sourceUrl: `https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=${common.officialId}`,
    verificationStatus: '초안',
    extractedBy: 'AI',
  }))
}
