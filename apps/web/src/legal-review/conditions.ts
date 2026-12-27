import type {ReviewConditions} from '@archi/types'

export const conditionGroups = {
  직통계단: {
    refugeFloor: '피난층',
    basement: '지하층',
    floorNumber: '해당 층 (지하는 음수)',
    buildingFloors: '건물 층수',
    floorUse: '해당 층 용도',
    unitsOnFloor: '층당 세대수',
    walkingDistanceM: '보행거리 (m)',
    actualRoute: '실제 보행 경로 확인',
    livingAreaM2: '층 전체 거실 합계 (㎡)',
    useAreaM2: '해당 용도 바닥면적 (㎡)',
    useLivingM2: '해당 용도 거실 합계 (㎡)',
    fireStructure: '구조 단서 해당',
    factoryException: '공장 특례 해당',
    automaticPlant: '자동화 생산시설',
    automaticSuppression: '자동소화설비',
    factoryCertified: '공장 부령 요건 해당',
    unmanned: '무인화',
    firstThreeUses: '제1~3호 용도 해당',
    fireCompartment: '방화구획',
    openCorridor: '갓복도',
    stairCases: '시행령 제34조제2항 각 호 검토 의견',
  },
  도로: {
    legalRoad: '법상 도로',
    roadWidthM: '도로 폭 (m)',
    requiredWidthM: '소요 폭 (m)',
    roadBoundary: '도로 경계 확인',
    centerLine: '중심선 확인',
    oppositeTerrain: '반대편 지형',
    terrainNotice: '지형 공고 확인',
    deadEnd: '막다른 도로',
    deadEndLengthM: '막다른 도로 길이 (m)',
    township: '읍·면',
    urban: '도시지역',
    corner: '도로 모퉁이',
    secondWidthM: '교차 도로 폭 (m)',
    cornerAngle: '교차각 (°)',
    frontageM: '접도 길이 (m)',
    frontageException: '접도 예외 해당',
    designatedLine: '건축선 별도 지정',
    lineNotice: '사전 공고 확인',
    lineDrawing: '도면 확인',
    finalNotice: '최종 고시 확인',
    lineNumber: '고시 번호',
    lineDate: '고시 시행일',
  },
  '폐지와 판본': {
    repeal: '대조 유형',
    repealSource: '폐지 자료',
    repealDate: '폐지 시행일',
    eventType: '사건 유형',
    transitionChecked: '부칙 확인',
    successorKey: '후속 후보',
    residualSource: '잔존 자료',
  },
} as const
export const labels = {
  ...conditionGroups.직통계단,
  ...conditionGroups.도로,
  ...conditionGroups['폐지와 판본'],
} satisfies Record<keyof ReviewConditions, string>
export const keys = Object.keys(labels) as (keyof ReviewConditions)[]
export const conditionsOf = (draft: ReviewConditions): ReviewConditions =>
  Object.fromEntries(
    keys
      .filter((k) => draft[k] != null)
      .map((k) => {
        const value = draft[k]
        if (k === 'floorUse' && typeof value === 'string' && value.trim())
          return [k, value]
        return [k, typeof value === 'string' ? value.trim() || null : value]
      }),
  )
export const conditionDisplay = (
  v: ReviewConditions[keyof ReviewConditions],
) =>
  v == null
    ? '미확인'
    : typeof v === 'boolean'
      ? v
        ? '예'
        : '아니요'
      : Array.isArray(v)
        ? v.map((x, i) => '제' + (i + 1) + '호 ' + x).join(' · ')
        : String(v)
