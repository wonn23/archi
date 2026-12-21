/** 사람이 원문과 대조해 직접 적은 조문 레코드. 자동 추출이 못 읽은 관할(구간 단서·번호 중복 등)에 쓴다. */
import type {BuildingOrdinanceClauseSeed} from '@/regulation-limits/seed/building-ordinances/clause'

export interface ManualOrdinance {
  jurisdiction: string
  ordinanceTitle: string
  officialId: string
  promulgationNo: string
  effectiveFrom: string
  /** 대조한 원문(예: '사용자 제공 PDF(제2592호)와 법제처 현행본') */
  checkedAgainst: string
}

export type ManualClause = Pick<
  BuildingOrdinanceClauseSeed,
  | 'article'
  | 'kind'
  | 'metric'
  | 'delegatedBy'
  | 'scope'
  | 'condition'
  | 'effect'
  | 'obligation'
  | 'sourceText'
> & {citesRepealedProvision?: boolean; note?: string}

export const defineManualClauses = (
  ordinance: ManualOrdinance,
  clauses: ManualClause[],
): BuildingOrdinanceClauseSeed[] => {
  const {checkedAgainst, ...common} = ordinance
  return clauses.map(({citesRepealedProvision, note, ...clause}) => ({
    ...common,
    ...clause,
    effectiveTo: null,
    citesRepealedProvision:
      citesRepealedProvision ??
      clause.delegatedBy.includes('건축법 시행령 제86조제1항'),
    sourceUrl: `https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=${common.officialId}`,
    verificationStatus: 'SOURCE_CHECKED',
    extractedBy: 'MANUAL',
    note: [`${checkedAgainst}와 대조함`, note].filter(Boolean).join(' / '),
  }))
}

/** 정북 이격 두 구간(10m 이하 고정 거리, 10m 초과 높이 비율) */
export const twoTiers = (fixedM: string, ratio: string) => ({
  tiers: [
    {
      heightFromM: null,
      heightToM: '10',
      distance: {kind: 'FIXED_M' as const, valueM: fixedM},
    },
    {
      heightFromM: '10',
      heightToM: null,
      distance: {kind: 'HEIGHT_RATIO' as const, ratio},
    },
  ],
})
