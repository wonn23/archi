/**
 * building_ordinance_clause 시드 전체. 자동 수집한 일조 규칙(sunlight/)을 레코드로 바꾸고,
 * 사람이 직접 적은 관할(manual/)은 자동 추출값 대신 쓴다. 일조 밖의 높이·층수 조문(height/)은 모든 관할에 더한다.
 */
import {type BuildingOrdinanceClauseSeed, sunlightClauses} from './clause'
import {HEIGHT_ORDINANCES} from './height'
import {heightClauses} from './height-clause'
import {MANUAL_CLAUSES} from './manual'
import {SUNLIGHT_RULES} from './sunlight'

const manualJurisdictions = new Set(
  MANUAL_CLAUSES.map(({jurisdiction}) => jurisdiction),
)

export const BUILDING_ORDINANCE_CLAUSE_SEEDS: BuildingOrdinanceClauseSeed[] = [
  ...SUNLIGHT_RULES.flatMap((entry) =>
    entry.status === 'RESOLVED' &&
    !manualJurisdictions.has(entry.rule.jurisdiction)
      ? sunlightClauses(entry.rule)
      : [],
  ),
  ...MANUAL_CLAUSES,
  ...HEIGHT_ORDINANCES.flatMap(heightClauses),
]

/** 레코드를 하나도 만들지 못한 관할과 사유 */
export const UNRESOLVED_JURISDICTIONS = SUNLIGHT_RULES.flatMap((entry) =>
  entry.status === 'UNRESOLVED' &&
  !manualJurisdictions.has(entry.unresolved.jurisdiction)
    ? [entry.unresolved]
    : [],
)
