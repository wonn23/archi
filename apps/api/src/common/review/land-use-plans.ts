import type {LandUsePlan} from '@archi/types'

/** 대지가 걸친 계획의 이름이 맞는지. 맞닿기만 한 계획(접합 3)은 뺀다. */
const isOnSite = (plans: LandUsePlan[], name: RegExp): boolean =>
  plans.some(
    ({cnflcAt, prposAreaDstrcCodeNm}) =>
      cnflcAt !== '3' && name.test(prposAreaDstrcCodeNm),
  )

export const isInDistrictPlanArea = (plans: LandUsePlan[]): boolean =>
  isOnSite(plans, /지구단위계획구역/)

/** 산업입지 및 개발에 관한 법률의 산업단지. 농공단지는 산업단지이고(제2조제8호) 준산업단지는 아니다(제2조제12호). */
export const isInIndustrialComplex = (plans: LandUsePlan[]): boolean =>
  isOnSite(plans, /(?<!준)산업단지|농공단지/)
