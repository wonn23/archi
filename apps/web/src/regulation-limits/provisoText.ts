import type {RegulationLimitProviso} from '@archi/types'

/** 한도 옆에 붙이는 단서 안내. 대지가 해당하는지는 판단하지 않는다. 수치가 없는 단서는 원문을 그대로 적는다. */
export const provisoText = (proviso: RegulationLimitProviso): string => {
  const {condition, maxPercent, sourceText} = proviso
  const guide =
    maxPercent === null ? sourceText : `${condition}이면 ${maxPercent}%까지`
  return `${guide}. 해당 여부는 직접 확인`
}
