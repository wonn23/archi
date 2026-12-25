/** 건축계획 입력값과 시뮬레이션 값을 서로 옮긴다. */
import {clamp, round} from 'lodash'
import type {DesignValues} from '@/land/designValues'
import {type Dials, type Massing, type MassingSite, settle} from './dials'

const DEFAULT_FLOORS = 3
const DEFAULT_FLOOR_HEIGHT = 4

/** 건축계획에 있는 값으로 시작한다. 없는 값은 상한과 기본값으로 채운다. */
export const initialDials = (
  values: DesignValues,
  site: MassingSite,
): Dials => {
  const {siteArea, limits} = site
  const {
    buildingArea,
    floorAreaForFar,
    groundFloors,
    basementFloors,
    parkingFloorArea,
  } = values
  const floors = groundFloors || DEFAULT_FLOORS
  // 주차장 면적은 지상과 지하를 나누지 않으므로, 지하층이 있으면 지하로, 없으면 지상으로 본다.
  const parking = parkingFloorArea || null
  const groundParking = basementFloors ? null : parking
  const groundArea = floorAreaForFar
    ? floorAreaForFar + (groundParking ?? 0)
    : null
  const upperRatio =
    buildingArea && groundArea && floors > 1
      ? round((groundArea / buildingArea - 1) / (floors - 1), 2) * 100
      : 100
  const coverage = buildingArea
    ? (buildingArea / siteArea) * 100
    : groundArea
      ? (groundArea / floors / siteArea) * 100
      : limits.coverage
  return settle(
    {
      wantedCoverage: coverage,
      floors,
      upperRatio: clamp(upperRatio, 30, 100),
      floorHeight: DEFAULT_FLOOR_HEIGHT,
      firstFloorHeight: null,
      undergroundParking: basementFloors ? (parking ?? 0) : 0,
      groundParking,
      undergroundOther: null,
    },
    site,
  )
}

/** 올림 때문에 상한을 넘지 않게 넷째 자리에서 내린다. */
const area = (value: number): number =>
  Math.floor(value * 10_000 + 1e-4) / 10_000

/** 검토 조회와 '건축계획에 반영'에 쓰는 값 */
export const toDesignValues = (
  massing: Massing,
  dials: Dials,
  {siteArea, buildingUse}: {siteArea: number; buildingUse: string},
): DesignValues => ({
  landUseNm: buildingUse,
  siteArea,
  groundFloors: dials.floors,
  buildingArea: area(massing.firstFloorArea),
  grossFloorArea: area(massing.grossFloorArea),
  floorAreaForFar: area(massing.farFloorArea),
  parkingFloorArea: area(massing.deductedParking + dials.undergroundParking),
})
