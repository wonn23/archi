import type {ProvisionRevisionResult} from '@archi/types'
import {groupBy, uniqBy} from 'lodash'

interface SetRule {
  ruleSetId: string
  regionCode: string
  revision: {result: ProvisionRevisionResult}
  rule: {
    provisionId: string
    itemKey: string
    conditions: unknown
    result: unknown
  }
}

const contentKey = ({rule}: SetRule): string => {
  const {provisionId, itemKey, conditions, result} = rule
  return JSON.stringify([provisionId, itemKey, conditions, result])
}

/**
 * 조례가 개정되면 한 지역에 옛 묶음과 새 묶음이 함께 있다. 근거가 기준일의 글과 모두 같은 묶음이 있으면 그것만 쓴다.
 * 그런 묶음이 없으면 모두 남겨, 개정됐다는 사실이 결과에 드러나게 한다.
 */
export const dropSuperseded = <T extends SetRule>(rules: readonly T[]): T[] =>
  Object.values(groupBy(rules, 'regionCode')).flatMap((regional) => {
    const sets = Object.values(groupBy(regional, 'ruleSetId'))
    const unchanged = sets.filter((set) =>
      set.every(({revision}) => revision.result === '변경없음'),
    )
    const chosen = unchanged.length > 0 ? unchanged : sets
    // 근거 글이 두 시행본에서 같으면 두 묶음이 모두 남는다. 내용이 같은 줄은 하나만 쓴다
    return uniqBy(chosen.flat(), contentKey)
  })
