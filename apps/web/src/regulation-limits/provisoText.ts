import type {RegulationLimitProviso} from '@archi/types'

/** 한도 옆에 붙이는 단서 안내. 대지가 해당하는지는 판단하지 않는다. 적용에서 빼는 단서는 이 한도가 적용되지 않는다고 적고, 그 밖에 수치가 없는 단서는 원문을 그대로 적는다. */
export const provisoText = (proviso: RegulationLimitProviso): string => {
  const {kind, condition, maxPercent, sourceText} = proviso
  if (kind === '적용제외') {
    return `${condition}이면 이 한도가 적용되지 않음. 해당 여부는 직접 확인`
  }
  const guide =
    maxPercent === null ? sourceText : `${condition}이면 ${maxPercent}%까지`
  return `${guide}. 해당 여부는 직접 확인`
}
