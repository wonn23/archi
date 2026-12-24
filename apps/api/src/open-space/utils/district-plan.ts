import type {LandUsePlan} from '@archi/types'

/** 대지가 지구단위계획구역에 걸치는지. 맞닿기만 한 계획(접합 3)은 뺀다. */
export const isInDistrictPlanArea = (plans: LandUsePlan[]): boolean =>
  plans.some(
    ({cnflcAt, prposAreaDstrcCodeNm}) =>
      cnflcAt !== '3' && /지구단위계획구역/.test(prposAreaDstrcCodeNm),
  )
