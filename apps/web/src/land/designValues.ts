/** 주소 검색 카드에서 넣는 설계값과, 그 값으로 만드는 조회 요청. */
import type {
  BuildingUseReviewQuery,
  LandRegister,
  NorthSunlightReviewQuery,
  OpenSpaceReviewQuery,
  ParkingRequirementQuery,
  RegulationLimitsQuery,
  SetbackReviewQuery,
} from '@archi/types'
import {round} from 'lodash'

export interface DesignValues {
  /** 토지이용행위명이자 건축물 용도 */
  landUseNm: string
  groundFloors?: number | null
  basementFloors?: number | null
  buildingArea?: number | null
  grossFloorArea?: number | null
  floorAreaForFar?: number | null
  /** 연면적 가운데 주차를 위한 시설의 바닥면적. 비우면 0으로 본다. */
  parkingFloorArea?: number | null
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
  siteArea != null && siteArea !== registered ? siteArea : undefined

const areaKeys = [
  'siteArea',
  'buildingArea',
  'grossFloorArea',
  'floorAreaForFar',
  'parkingFloorArea',
] as const
export type AreaErrors = Partial<Record<(typeof areaKeys)[number], string>>

// InputNumber는 해석할 수 없는 문자열을 입력해도 직전 숫자를 유지한다.
export const areaFormatError = (text: string) => {
  const value = text.trim()
  if (
    !value ||
    /^(?:\d+(?:\.\d{0,4})?|\.\d{1,4})$/.test(value.replaceAll(',', ''))
  )
    return undefined
  return '0 이상인 숫자를 소수 넷째 자리까지 입력하세요.'
}

/** 입력칸과 요청이 같은 기준으로 오류를 판단한다. 반올림으로 잘못된 값을 통과시키지 않는다. */
export const areaErrors = (
  values: DesignValues,
  formatErrors: AreaErrors = {},
): AreaErrors => {
  const {siteArea, grossFloorArea, floorAreaForFar, parkingFloorArea} = values
  const errors: AreaErrors = {...formatErrors}
  for (const key of areaKeys) {
    const area = values[key]
    if (area != null && !/^\d{1,9}(?:\.\d{1,4})?$/.test(String(area))) {
      errors[key] = '0 이상, 정수 9자리·소수 4자리 이내로 입력하세요.'
    }
  }
  if (siteArea != null && siteArea <= 0)
    errors.siteArea = '대지면적은 0보다 커야 합니다.'
  if (grossFloorArea != null && !errors.grossFloorArea) {
    if (floorAreaForFar != null && floorAreaForFar > grossFloorArea) {
      errors.floorAreaForFar = '산정용 연면적은 전체 연면적을 넘을 수 없습니다.'
    }
    if (parkingFloorArea != null && parkingFloorArea > grossFloorArea) {
      errors.parkingFloorArea = '주차장 면적은 전체 연면적을 넘을 수 없습니다.'
    }
  }
  return errors
}

// 공란은 대장값 사용, 0 이하는 잘못된 분모다. 다른 검토는 기존 양수만 전송한다.
const siteAreaParam = ({
  siteArea,
}: DesignValues): {siteArea?: string} | null => {
  if (siteArea == null) return {}
  return siteArea > 0 ? {siteArea: String(round(siteArea, 4))} : null
}

/** 대지면적 오류는 조회 자체를 막고 계획 면적 오류는 해당 입력만 제외한다. */
export const toRegulationLimitsQuery = (
  pnu: string | null,
  values: DesignValues,
  formatErrors?: AreaErrors,
): RegulationLimitsQuery | null => {
  const {buildingArea, grossFloorArea, floorAreaForFar} = values
  const errors = areaErrors(values, formatErrors)
  const site = siteAreaParam(values)
  if (!pnu || site === null || errors.siteArea) return null
  return {
    pnu,
    ...site,
    ...(buildingArea != null && !errors.buildingArea
      ? {buildingArea: String(buildingArea)}
      : {}),
    ...(grossFloorArea != null && !errors.grossFloorArea
      ? {grossFloorArea: String(grossFloorArea)}
      : {}),
    ...(floorAreaForFar != null && !errors.floorAreaForFar
      ? {floorAreaForFar: String(floorAreaForFar)}
      : {}),
  }
}

/** 시설면적 = 연면적 − 주차장 면적(주차장법 시행령 별표 1 비고). 연면적이 없으면 null */
export const facilityArea = (values: DesignValues): number | null => {
  const {grossFloorArea, parkingFloorArea} = values
  if (!grossFloorArea) return null
  // 소수 뺄셈의 오차를 api가 받는 넷째 자리에서 없앤다.
  return round(grossFloorArea - (parkingFloorArea ?? 0), 4)
}

/** 행위제한정보를 조회하려면 더 필요한 입력값 */
export const regulationMissing = ({landUseNm}: DesignValues): string[] =>
  landUseNm ? [] : ['용도']

/** 용도만 있으면 조회한다. 면적이나 층수에 따라 결과가 갈리면 api가 더 넣을 값을 알려 준다. */
export const toBuildingUseQuery = (
  pnu: string | null,
  values: DesignValues,
): BuildingUseReviewQuery | null => {
  const {landUseNm, groundFloors} = values
  if (!pnu || !landUseNm) return null
  const area = facilityArea(values)
  return {
    pnu,
    buildingUse: landUseNm,
    ...(area !== null && area > 0 ? {floorArea: String(area)} : {}),
    ...(groundFloors ? {groundFloors: String(groundFloors)} : {}),
    ...siteAreaParam(values),
  }
}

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

/** 대지 안의 공지를 검토하려면 더 필요한 입력값 */
export const setbackMissing = openSpaceMissing

/** 연면적은 주차장 면적을 빼지 않고 넘긴다. */
export const toSetbackQuery = (
  pnu: string | null,
  values: DesignValues,
): SetbackReviewQuery | null => {
  const {landUseNm, grossFloorArea, groundFloors} = values
  if (!pnu || !grossFloorArea || setbackMissing(values).length > 0) return null
  return {
    pnu,
    buildingUse: landUseNm,
    // api는 소수점 넷째 자리까지 받는다.
    grossFloorArea: String(round(grossFloorArea, 4)),
    ...(groundFloors ? {groundFloors: String(groundFloors)} : {}),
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
