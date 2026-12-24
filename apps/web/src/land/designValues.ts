/** 주소 검색 카드에서 넣는 설계값과, 그 값으로 만드는 조회 요청. */
import type {
  LandRegister,
  NorthSunlightReviewQuery,
  OpenSpaceReviewQuery,
  ParkingRequirementQuery,
  RegulationLimitsQuery,
} from '@archi/types'
import {round} from 'lodash'

export interface DesignValues {
  /** 토지이용행위명이자 건축물 용도 */
  landUseNm: string
  groundFloors?: number | null
  basementFloors?: number | null
  buildingArea?: number | null
  grossFloorArea?: number | null
  /** 연면적 가운데 주차를 위한 시설의 바닥면적. 비우면 0으로 본다. */
  parkingFloorArea?: number | null
  /** 연면적 가운데 지하층 면적. 지하 층수를 넣지 않았으면 비워도 된다. */
  basementFloorArea?: number | null
  /** 지상층 가운데 용적률을 계산할 때 빼는 면적(지상 주차장 등). 비우면 0으로 본다. */
  farExcludedGroundArea?: number | null
  siteArea?: number | null
  buildingHeight?: number | null
  northBoundaryDistance?: number | null
}

/** 토지대장 면적(㎡). 대장에 면적이 없거나 0이면 모르는 것으로 보고 null */
export const registerArea = (register?: LandRegister): number | null => {
  const area = Number(register?.lndpclAr)
  return area > 0 ? area : null
}

/** 토지대장 면적을 그대로 두었으면 넘기지 않는다. 같은 조회를 되풀이하지 않고, 화면에 출처가 토지대장으로 나오게 하기 위함이다. */
export const editedSiteArea = (
  siteArea: number | null | undefined,
  registered: number | null,
): number | undefined =>
  siteArea && siteArea !== registered ? siteArea : undefined

// api는 면적을 소수점 넷째 자리까지 받는다.
const siteAreaParam = ({siteArea}: DesignValues): {siteArea?: string} =>
  siteArea ? {siteArea: String(round(siteArea, 4))} : {}

/** 대지면적이 비면 api가 토지대장 면적을 쓴다. */
export const toRegulationLimitsQuery = (
  pnu: string | null,
  values: DesignValues,
): RegulationLimitsQuery | null =>
  pnu ? {pnu, ...siteAreaParam(values)} : null

/** 시설면적 = 연면적 − 주차장 면적(주차장법 시행령 별표 1 비고). 연면적이 없으면 null */
export const facilityArea = (values: DesignValues): number | null => {
  const {grossFloorArea, parkingFloorArea} = values
  if (!grossFloorArea) return null
  // 소수 뺄셈의 오차를 api가 받는 넷째 자리에서 없앤다.
  return round(grossFloorArea - (parkingFloorArea ?? 0), 4)
}

/** 건폐율을 계산하려면 더 필요한 입력값 */
export const coverageMissing = ({buildingArea}: DesignValues): string[] =>
  buildingArea ? [] : ['건축면적']

/** 용적률 산정용 연면적 = 연면적 − 지하층 면적 − 제외 지상 면적(건축법 시행령 제119조제1항제4호). 연면적이 없으면 null */
const farFloorAreaOf = (values: DesignValues): number | null => {
  const {grossFloorArea, basementFloorArea, farExcludedGroundArea} = values
  if (!grossFloorArea) return null
  return round(
    grossFloorArea - (basementFloorArea ?? 0) - (farExcludedGroundArea ?? 0),
    4,
  )
}

/** 용적률을 계산하려면 더 필요한 입력값 */
export const farMissing = (values: DesignValues): string[] => {
  const {basementFloors, basementFloorArea} = values
  const area = farFloorAreaOf(values)
  return [
    area === null ? '연면적' : null,
    // 지하층이 있는데 면적을 모르면 용적률이 실제보다 크게 나온다.
    basementFloors && basementFloorArea == null
      ? '연면적 중 지하층 면적'
      : null,
    area !== null && area <= 0
      ? '연면적보다 작은 지하층·용적률 산정 제외 면적'
      : null,
  ].filter((name) => name !== null)
}

/** 용적률 산정용 연면적(㎡). 입력값이 모자라면 null */
export const farFloorArea = (values: DesignValues): number | null =>
  farMissing(values).length === 0 ? farFloorAreaOf(values) : null

/** 행위제한정보를 조회하려면 더 필요한 입력값 */
export const regulationMissing = ({landUseNm}: DesignValues): string[] =>
  landUseNm ? [] : ['용도']

/** 주차대수를 산정하려면 더 필요한 입력값 */
export const parkingMissing = (values: DesignValues): string[] => {
  const area = facilityArea(values)
  return [
    values.landUseNm ? null : '용도',
    area === null ? '연면적' : null,
    area !== null && area <= 0 ? '연면적보다 작은 주차장 면적' : null,
  ].filter((name) => name !== null)
}

export const toParkingQuery = (
  pnu: string | null,
  values: DesignValues,
): ParkingRequirementQuery | null =>
  pnu && parkingMissing(values).length === 0
    ? {
        pnu,
        buildingUse: values.landUseNm,
        facilityAreaSqm: String(facilityArea(values)),
      }
    : null

/** 공개공지를 검토하려면 더 필요한 입력값 */
export const openSpaceMissing = (values: DesignValues): string[] =>
  [
    values.landUseNm ? null : '용도',
    values.grossFloorArea ? null : '연면적',
  ].filter((name) => name !== null)

/** 연면적은 주차장 면적을 빼지 않고 넘긴다. 대지면적이 비면 api가 토지대장 면적을 쓴다. */
export const toOpenSpaceQuery = (
  pnu: string | null,
  values: DesignValues,
): OpenSpaceReviewQuery | null => {
  const {landUseNm, grossFloorArea, groundFloors} = values
  if (!pnu || !grossFloorArea || openSpaceMissing(values).length > 0) {
    return null
  }
  return {
    pnu,
    buildingUse: landUseNm,
    // api는 소수점 넷째 자리까지 받는다.
    grossFloorArea: String(round(grossFloorArea, 4)),
    ...(groundFloors ? {groundFloors: String(groundFloors)} : {}),
    ...siteAreaParam(values),
  }
}

/** 정북 일조를 판정하려면 더 필요한 입력값 */
export const northSunlightMissing = (values: DesignValues): string[] => {
  const {buildingHeight, northBoundaryDistance} = values
  return [
    buildingHeight ? null : '건물 높이',
    // 0m(경계에 붙임)도 유효한 값이다.
    northBoundaryDistance == null ? '정북 경계까지 거리' : null,
  ].filter((name) => name !== null)
}

/** 더 필요한 입력값을 알리는 문장. 모두 있으면 undefined */
export const missingText = (missing: string[]): string | undefined =>
  missing.length > 0
    ? `건축 계획에 다음 값을 입력하세요: ${missing.join(', ')}`
    : undefined

export const toNorthSunlightQuery = (
  pnu: string | null,
  values: DesignValues,
): NorthSunlightReviewQuery | null => {
  if (!pnu || northSunlightMissing(values).length > 0) return null
  const {buildingHeight, northBoundaryDistance, groundFloors, landUseNm} =
    values
  return {
    pnu,
    buildingHeightM: String(buildingHeight),
    northBoundaryDistanceM: String(northBoundaryDistance),
    ...(groundFloors ? {floors: String(groundFloors)} : {}),
    // '공동주택'만으로는 아파트인지 알 수 없어 용도 단서를 따지지 않게 넘기지 않는다.
    ...(landUseNm && landUseNm !== '공동주택' ? {buildingUse: landUseNm} : {}),
  }
}
