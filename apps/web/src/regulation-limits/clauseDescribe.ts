// 조문 구조화 값(scope·condition·effect)을 사람이 읽는 문장으로 바꾼다.
// 저장값은 코드가 읽는 영문 식별자(fact·op·kind)라 그대로 두고 화면에서만 번역한다.
// 모르는 식별자나 모양은 추측하지 않고 원본 JSON을 그대로 돌려준다.

export interface DescribedNode {
  text: string
  children?: DescribedNode[]
}

type Json = Record<string, unknown>

const FACT_LABELS: Record<string, string> = {
  BUILDING_FLOORS: '층수',
  BUILDING_HEIGHT_M: '건축물 높이(m)',
  BUILDING_USE: '건축물 용도',
  ZONE: '용도지역',
  FIRST_FLOOR_LEVEL_M: '1층 바닥 높이(m)',
  ROOF_PITCH: '지붕 경사',
  ROAD_WIDTH_M: '도로 너비(m)',
  SITE_TYPE: '대지 유형',
}

const OP_LABELS: Record<string, string> = {
  LT: '<',
  LTE: '≤',
  GT: '>',
  GTE: '≥',
  EQ: '=',
}

const BASE_BUILDING_LABELS: Record<string, string> = {
  SELF: '자기 건축물',
  LOWER: '낮은 건축물',
}

const isJson = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const raw = (value: unknown): DescribedNode[] => [{text: JSON.stringify(value)}]

const toList = (value: unknown) =>
  Array.isArray(value) ? value.map(String).join(', ') : String(value)

const describeCondition = (condition: unknown): DescribedNode[] => {
  if (!isJson(condition)) return raw(condition)
  const {all, any, not, manual, fact, op, value} = condition
  if (Array.isArray(all)) {
    return [
      {
        text: '다음을 모두 충족',
        children: all.flatMap((child) => describeCondition(child)),
      },
    ]
  }
  if (Array.isArray(any)) {
    return [
      {
        text: '다음 중 하나 이상 충족',
        children: any.flatMap((child) => describeCondition(child)),
      },
    ]
  }
  if (not !== undefined) {
    return [{text: '다음이 아닐 것', children: describeCondition(not)}]
  }
  if (typeof manual === 'string') return [{text: `${manual} (직접 확인)`}]
  if (
    typeof fact === 'string' &&
    typeof op === 'string' &&
    value !== undefined
  ) {
    const label = FACT_LABELS[fact]
    if (label === undefined) return raw(condition)
    if (op === 'IN') return [{text: `${label}이(가) ${toList(value)} 중 하나`}]
    const symbol = OP_LABELS[op]
    if (symbol === undefined) return raw(condition)
    return [{text: `${label} ${symbol} ${toList(value)}`}]
  }
  return raw(condition)
}

const describeScope = (scope: Json): DescribedNode[] => {
  const labels: [string, string][] = [
    ['zones', '용도지역'],
    ['buildingUses', '건축물 용도'],
    ['excludedBuildingUses', '제외 용도'],
    ['siteTypes', '대지 유형'],
  ]
  const known = labels.filter(([key]) => scope[key] !== undefined)
  const unknownKeys = Object.keys(scope).filter(
    (key) => !labels.some(([known]) => known === key),
  )
  if (known.length === 0 || unknownKeys.length > 0) return raw(scope)
  return known.map(([key, label]) => ({
    text: `${label}: ${toList(scope[key])}`,
  }))
}

const heightRange = (from: unknown, to: unknown) => {
  if (from === null && to === null) return '전체 높이'
  if (from === null) return `높이 ${String(to)}m 이하`
  if (to === null) return `높이 ${String(from)}m 초과`
  return `높이 ${String(from)}m 초과 ${String(to)}m 이하`
}

const describeTier = (tier: unknown): DescribedNode => {
  if (!isJson(tier) || !isJson(tier.distance))
    return {text: JSON.stringify(tier)}
  const {heightFromM, heightToM, distance} = tier
  const {kind, valueM, ratio} = distance
  const range = heightRange(heightFromM, heightToM)
  if (kind === 'FIXED_M' && valueM !== undefined) {
    return {text: `${range}: 인접대지경계선에서 ${String(valueM)}m 이상 이격`}
  }
  if (kind === 'HEIGHT_RATIO' && ratio !== undefined) {
    return {
      text: `${range}: 인접대지경계선에서 해당 부분 높이의 ${String(ratio)} 이상 이격`,
    }
  }
  return {text: JSON.stringify(tier)}
}

const describeEffect = (effect: Json): DescribedNode[] => {
  const {
    tiers,
    minDistanceM,
    baseBuilding,
    heightRatio,
    urbanHousingHeightRatio,
    maxFloors,
    minFloors,
    maxHeightM,
    minHeightM,
    relaxation,
    maxHeightToDistanceRatio,
    notApplied,
  } = effect
  if (Array.isArray(tiers)) return tiers.map(describeTier)
  if (Array.isArray(notApplied)) {
    return [{text: `적용 제외: ${toList(notApplied)}`}]
  }
  if (typeof baseBuilding === 'string' && heightRatio !== undefined) {
    const base = BASE_BUILDING_LABELS[baseBuilding]
    if (base === undefined) return raw(effect)
    const lines = [{text: `${base} 높이 × ${String(heightRatio)} 이상 띄움`}]
    if (urbanHousingHeightRatio != null) {
      lines.push({
        text: `도시형생활주택: ${base} 높이 × ${String(urbanHousingHeightRatio)}`,
      })
    }
    if (minDistanceM != null) {
      lines.push({text: `최소 ${String(minDistanceM)}m`})
    }
    return lines
  }
  if (minDistanceM != null) {
    return [{text: `인접대지경계선까지 ${String(minDistanceM)}m 이상`}]
  }
  if (maxFloors !== undefined || minFloors !== undefined) {
    return [
      ...(minFloors !== undefined
        ? [{text: `최소 ${String(minFloors)}층`}]
        : []),
      ...(maxFloors !== undefined
        ? [{text: `최대 ${String(maxFloors)}층`}]
        : []),
    ]
  }
  if (maxHeightM !== undefined)
    return [{text: `최대 높이 ${String(maxHeightM)}m`}]
  if (minHeightM !== undefined)
    return [{text: `최소 높이 ${String(minHeightM)}m`}]
  if (isJson(relaxation)) {
    const {maxRatio, formula} = relaxation
    if (maxRatio == null && formula == null) return raw(effect)
    return [
      ...(maxRatio != null
        ? [{text: `높이 한도 × ${String(maxRatio)} 이하로 완화`}]
        : []),
      ...(formula != null
        ? [{text: `완화 산식: 높이 한도 × (${String(formula)})`}]
        : []),
    ]
  }
  if (maxHeightToDistanceRatio !== undefined) {
    return [{text: `높이 ≤ 수평거리 × ${String(maxHeightToDistanceRatio)}`}]
  }
  return raw(effect)
}

export const describeClauseValue = (
  part: 'scope' | 'condition' | 'effect',
  value: object | null,
): DescribedNode[] => {
  if (value === null) return []
  if (part === 'condition') return describeCondition(value)
  if (!isJson(value)) return raw(value)
  return part === 'scope' ? describeScope(value) : describeEffect(value)
}
