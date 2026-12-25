/**
 * 다이얼 6개의 연동 규칙. 화면과 무관한 계산만 둔다.
 * 기준이 되는 값은 건폐율, 지상층수, 상부층 면적비이고 용적률은 이 셋으로 계산한다.
 * 부동소수 오차로 상한을 넘지 않도록 건폐율은 0.01%, 면적비는 1% 단위의 정수로 다룬다.
 */
import {clamp, round} from 'lodash'

export const UPPER_RATIO_RANGE = [30, 100] as const
export const FLOOR_HEIGHT_RANGE = [3, 6] as const
const DEFAULT_FLOORS = 12
const MAX_SCREEN_FLOORS = 60
/** 다이얼로 건물이 사라지지 않게 하는 가장 작은 건폐율(0.01% 단위) */
const MIN_COVERAGE = 1

export interface MassingLimits {
  /** 건폐율 상한(%) */
  coverage: number
  /** 용적률 상한(%) */
  far: number
  /** 층수 상한. 모르면 null */
  floors: number | null
  /** 높이 상한(m). 모르면 null */
  height: number | null
}

export interface Dials {
  /** 사용자가 정한 건폐율(%). 용적률 때문에 줄어도 이 값은 남겨 두어 층수를 내리면 되돌아온다 */
  wantedCoverage: number
  floors: number
  /** 1층에 대한 상부층 바닥면적의 비율(%) */
  upperRatio: number
  /** 기준층고(m) */
  floorHeight: number
  /** 1층 층고(m). 비우면 기준층고와 같다 */
  firstFloorHeight: number | null
  /** 지하 주차면적(㎡) */
  undergroundParking: number
  /** 건물에 딸린 지상 주차면적(㎡). 용적률에서 뺀다 */
  groundParking: number | null
  /** 지하의 주차 외 면적(㎡). 전체 연면적에만 들어간다 */
  undergroundOther: number | null
}

export interface MassingSite {
  siteArea: number
  limits: MassingLimits
}

export interface Massing {
  /** 용적률 상한 안으로 줄인 건폐율(%) */
  coverage: number
  far: number
  height: number
  /** 1층 바닥면적(㎡). 건축면적으로 본다 */
  firstFloorArea: number
  upperFloorArea: number
  /** 지상층 면적에서 뺀 지상 주차면적(㎡) */
  deductedParking: number
  /** 용적률 산정용 연면적(㎡) */
  farFloorArea: number
  /** 지하층을 포함한 전체 연면적(㎡) */
  grossFloorArea: number
  /** 다이얼이 멈추는 값 */
  max: {
    coverage: number
    far: number
    floors: number
    floorHeight: number
    undergroundParking: number
  }
  /** 용적률 상한 때문에 건폐율이 사용자가 정한 값보다 작은지 */
  isReduced: boolean
}

/** 내림할 때 0.29 × 100 = 28.999…처럼 오차로 한 단위가 빠지지 않게 하는 여유 */
const EPSILON = 1e-7
const floorTo = (value: number, digits: number): number => {
  const unit = 10 ** digits
  return Math.floor(value * unit + EPSILON) / unit
}
const toHundredths = (percent: number): number =>
  Math.floor(percent * 100 + EPSILON)

/** 1층 면적에 대한 지상층 면적 합계의 비율(1층 = 100) */
const stackRatio = ({floors, upperRatio}: Dials): number =>
  100 + (floors - 1) * upperRatio

const farOf = (
  coverageHundredths: number,
  dials: Dials,
  siteArea: number,
): number =>
  Math.max(
    0,
    (coverageHundredths * stackRatio(dials)) / 10_000 -
      ((dials.groundParking ?? 0) / siteArea) * 100,
  )

/** 용적률이 주어진 값을 넘지 않는 가장 큰 건폐율(0.01% 단위) */
const coverageForFar = (
  far: number,
  dials: Dials,
  siteArea: number,
): number => {
  const parkingPercent = ((dials.groundParking ?? 0) / siteArea) * 100
  let coverage = Math.floor(
    ((far + parkingPercent) * 10_000) / stackRatio(dials) + EPSILON,
  )
  while (coverage > MIN_COVERAGE && farOf(coverage, dials, siteArea) > far) {
    coverage -= 1
  }
  return Math.max(MIN_COVERAGE, coverage)
}

const firstHeight = ({firstFloorHeight, floorHeight}: Dials): number =>
  firstFloorHeight ?? floorHeight

export const heightOf = (dials: Dials): number =>
  round(firstHeight(dials) + (dials.floors - 1) * dials.floorHeight, 4)

/** 층수 상한과 높이 상한이 모두 없을 때 다이얼이 움직이는 범위. 법정 상한이 아니다. */
export const screenFloors = ({coverage, far}: MassingLimits): number =>
  clamp(Math.ceil((far / coverage) * 2), DEFAULT_FLOORS, MAX_SCREEN_FLOORS)

export const maxFloors = (dials: Dials, limits: MassingLimits): number => {
  const {floors, height} = limits
  const byHeight =
    height === null
      ? null
      : Math.floor(
          (height - firstHeight(dials)) / dials.floorHeight + 1 + EPSILON,
        )
  const caps = [floors, byHeight].filter((cap) => cap !== null)
  return Math.max(1, caps.length > 0 ? Math.min(...caps) : screenFloors(limits))
}

const maxFloorHeight = (dials: Dials, {height}: MassingLimits): number => {
  const {floors, firstFloorHeight} = dials
  const [low, high] = FLOOR_HEIGHT_RANGE
  if (height === null) return high
  if (firstFloorHeight === null) {
    return clamp(floorTo(height / floors, 2), Math.min(low, height), high)
  }
  return floors === 1
    ? high
    : clamp(floorTo((height - firstFloorHeight) / (floors - 1), 2), low, high)
}

/** 높이 상한 안에서 1층 층고를 얼마까지 높일 수 있는지. 상한이 없으면 null */
export const maxFirstFloorHeight = (
  {floors, floorHeight}: Dials,
  {height}: MassingLimits,
): number | null =>
  height === null
    ? null
    : Math.max(0.1, floorTo(height - (floors - 1) * floorHeight, 2))

/** 상한이나 대지면적이 바뀌어도 모든 값이 범위 안에 있게 한다. */
export const settle = (dials: Dials, site: MassingSite): Dials => {
  const {siteArea, limits} = site
  const {height, coverage} = limits
  const [lowHeight, highHeight] = FLOOR_HEIGHT_RANGE
  const [lowRatio, highRatio] = UPPER_RATIO_RANGE
  const heights = {
    ...dials,
    floorHeight: clamp(
      dials.floorHeight,
      Math.min(lowHeight, height ?? lowHeight),
      Math.min(highHeight, height ?? highHeight),
    ),
    firstFloorHeight:
      dials.firstFloorHeight === null
        ? null
        : clamp(dials.firstFloorHeight, 0.1, height ?? Infinity),
  }
  return {
    ...heights,
    floors: clamp(Math.round(dials.floors), 1, maxFloors(heights, limits)),
    upperRatio: clamp(Math.round(dials.upperRatio), lowRatio, highRatio),
    wantedCoverage: clamp(
      toHundredths(dials.wantedCoverage) / 100,
      MIN_COVERAGE / 100,
      floorTo(coverage, 2),
    ),
    undergroundParking: clamp(dials.undergroundParking, 0, siteArea * 2),
  }
}

export const computeMassing = (dials: Dials, site: MassingSite): Massing => {
  const {siteArea, limits} = site
  const {floors, upperRatio, undergroundParking} = dials
  const byFar = coverageForFar(limits.far, dials, siteArea)
  const maxCoverage = Math.min(toHundredths(limits.coverage), byFar)
  const wanted = toHundredths(dials.wantedCoverage)
  const coverage = Math.max(MIN_COVERAGE, Math.min(wanted, maxCoverage))
  const firstFloorArea = (siteArea * coverage) / 10_000
  const upperFloorArea = (firstFloorArea * upperRatio) / 100
  const groundArea = firstFloorArea + upperFloorArea * (floors - 1)
  const deductedParking = Math.min(dials.groundParking ?? 0, groundArea)
  return {
    coverage: coverage / 100,
    far: farOf(coverage, dials, siteArea),
    height: heightOf(dials),
    firstFloorArea,
    upperFloorArea,
    deductedParking,
    farFloorArea: groundArea - deductedParking,
    grossFloorArea:
      groundArea + undergroundParking + (dials.undergroundOther ?? 0),
    max: {
      coverage: maxCoverage / 100,
      far: farOf(maxCoverage, dials, siteArea),
      floors: maxFloors(dials, limits),
      floorHeight: maxFloorHeight(dials, limits),
      undergroundParking: siteArea * 2,
    },
    isReduced: coverage < wanted,
  }
}

export type DialMove =
  | {key: 'far'; value: number}
  | {
      key:
        | 'coverage'
        | 'floors'
        | 'upperRatio'
        | 'floorHeight'
        | 'undergroundParking'
      value: number
    }
  | {
      key: 'firstFloorHeight' | 'groundParking' | 'undergroundOther'
      value: number | null
    }

/** 다이얼 하나를 움직인다. 끝값을 넘으면 끝값에서 멈춘다. */
export const moveDial = (
  dials: Dials,
  move: DialMove,
  site: MassingSite,
): Dials => {
  const {siteArea, limits} = site
  const {max} = computeMassing(dials, site)
  switch (move.key) {
    case 'coverage':
      return settle(
        {...dials, wantedCoverage: Math.min(move.value, max.coverage)},
        site,
      )
    case 'far': {
      const far = clamp(move.value, 0, max.far)
      const coverage = coverageForFar(far, dials, siteArea)
      return settle({...dials, wantedCoverage: coverage / 100}, site)
    }
    case 'floorHeight':
      return settle(
        {...dials, floorHeight: Math.min(move.value, max.floorHeight)},
        site,
      )
    case 'firstFloorHeight': {
      const cap = maxFirstFloorHeight(dials, limits)
      const value =
        move.value === null || cap === null
          ? move.value
          : Math.min(move.value, cap)
      return settle({...dials, firstFloorHeight: value}, site)
    }
    default:
      return settle({...dials, [move.key]: move.value}, site)
  }
}
