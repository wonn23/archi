import type {LandUsePlan} from '@archi/types'
import {groupBy, sortBy, uniqBy} from 'lodash'

/** 이름이 같은 용도지역지구를 묶은 한 줄. 화면에서만 쓰고 검토와 Excel은 원자료를 쓴다. */
export interface LandUsePlanGroup {
  name: string
  /** 포함, 저촉, 접합 순. 뜻이 달라 하나로 합치지 않는다. */
  conflicts: Pick<LandUsePlan, 'cnflcAt' | 'cnflcAtNm'>[]
}

/** 가장 앞선 저촉여부(포함, 저촉, 접합) 순으로 놓고, 같으면 원자료 순서를 지킨다. */
export const groupLandUsePlans = (plans: LandUsePlan[]): LandUsePlanGroup[] => {
  const groups = Object.entries(
    groupBy(plans, ({prposAreaDstrcCodeNm}) => prposAreaDstrcCodeNm.trim()),
  ).map(([name, items]): LandUsePlanGroup => {
    return {name, conflicts: uniqBy(sortBy(items, 'cnflcAt'), 'cnflcAt')}
  })
  return sortBy(groups, ({conflicts}) => conflicts[0].cnflcAt)
}
