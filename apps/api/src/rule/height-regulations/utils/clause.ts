/**
 * 건축조례의 층수·높이 조문을 '항·호 하나 = 규칙 하나'로 담는 형식.
 * 수치는 10진 문자열, 비율은 분수 문자열('1/2')로 둔다.
 */

/** 정북방향 인접 대지경계선에서 띄어야 하는 거리 */
export type SunlightDistance =
  | {kind: 'FIXED_M'; valueM: string}
  // ratio는 분수 문자열이다(예: '2분의 1' → '1/2'). 3분의 1처럼 10진수로 끝나지 않는 값이 있어 분수로 둔다
  | {kind: 'HEIGHT_RATIO'; ratio: string}

export interface SunlightTier {
  /** 이 높이를 초과하는 부분(m). 아래 끝이 없으면 null */
  heightFromM: string | null
  /** 이 높이 이하인 부분(m). 위 끝이 없으면 null */
  heightToM: string | null
  distance: SunlightDistance
}

/**
 * 한도, 조건부한도(조건이 맞을 때 한도 대신 쓰는 한도), 적용제외, 적용대상,
 * 위임(다른 계획(지구단위계획 등)에 맡김), 절차, 미구조화(값을 읽지 못한 조문)
 */
export type ClauseKind =
  '한도' | '조건부한도' | '적용제외' | '적용대상' | '위임' | '절차' | '미구조화'

/** 필수(하여야 한다·적용하지 아니한다), 재량(할 수 있다·적용하지 아니할 수 있다) */
export type ClauseObligation = '필수' | '재량'

/** 조건식이 묻는 사실. 엔진이 입력에서 값을 찾지 못하면 미정으로 평가한다 */
export type ClauseFact =
  | 'BUILDING_FLOORS'
  | 'BUILDING_HEIGHT_M'
  | 'BUILDING_USE'
  | 'ZONE'
  | 'FIRST_FLOOR_LEVEL_M'
  | 'ROOF_PITCH'
  | 'ROAD_WIDTH_M'
  | 'SITE_TYPE'

export type ClauseCondition =
  | {all: ClauseCondition[]}
  | {any: ClauseCondition[]}
  | {not: ClauseCondition}
  | {
      fact: ClauseFact
      op: 'LT' | 'LTE' | 'GT' | 'GTE' | 'EQ' | 'IN'
      value: string | string[]
    }
  // 사람이 사실을 확인해야 하는 조건(예: '정북방향으로 접하는 대지의 소유자와 합의한 경우'). 엔진은 미정으로 본다
  | {manual: string}

export interface ClauseScope {
  zones?: string[]
  buildingUses?: string[]
  excludedBuildingUses?: string[]
  siteTypes?: string[]
}

export type ClauseEffect =
  /** 정북 이격 구간 */
  | {tiers: SunlightTier[]}
  /** 인접대지경계선까지 최소 거리 */
  | {minDistanceM: string}
  /** 인동거리: 기준 건축물(SELF 자기, LOWER 낮은 건축물) 높이의 비율과 최소 거리 */
  | {
      baseBuilding: 'SELF' | 'LOWER'
      heightRatio: string
      urbanHousingHeightRatio: string | null
      minDistanceM: string | null
    }
  | {maxFloors: string; minFloors?: string}
  | {minFloors: string}
  | {maxHeightM: string}
  | {minHeightM: string}
  /** 높이·층수 한도를 늘려 주는 완화. 상한 배수(분수)와 산식 중 원문에 있는 것만 둔다 */
  | {relaxation: {maxRatio: string | null; formula: string | null}}
  /** 높이 ≤ 수평거리 × 비율 */
  | {maxHeightToDistanceRatio: string}
  /** 적용하지 않는 제한 항목 */
  | {notApplied: string[]}
