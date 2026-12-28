import type {LandUsePlan} from '@archi/types'

/** 도시지역의 용도지역(국토계획법 제36조제1항제1호). 세분 여부와 관계없이 이름 끝으로 가린다. */
const URBAN_ZONE = /(주거|상업|공업|녹지)지역$/
const URBAN_OR_PLANNED = /^도시지역$|지구단위계획구역/

/** 대지가 도시지역이나 지구단위계획구역에 걸치는지. 맞닿기만 한 계획(접합 3)은 뺀다. */
export const isUrbanOrPlannedArea = (
  plans: LandUsePlan[],
  zoningDistricts: string[],
): boolean =>
  zoningDistricts.some((zone) => URBAN_ZONE.test(zone)) ||
  plans.some(
    ({cnflcAt, prposAreaDstrcCodeNm}) =>
      cnflcAt !== '3' && URBAN_OR_PLANNED.test(prposAreaDstrcCodeNm.trim()),
  )
