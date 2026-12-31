import {uniqBy} from 'lodash'

export interface Ranked {
  /** 조각과 그 조각이 놓인 버전을 함께 가리키는 값 */
  key: string
}

// 순위를 점수로 바꿀 때 더하는 수. 클수록 1위와 10위의 차이가 줄어든다
const RANK_OFFSET = 20

/**
 * 두 순위를 하나로 합친다(RRF). 유사도와 단어 점수는 크기가 달라 더할 수 없으므로 몇 위인지만 쓴다.
 * weight는 첫 순위를 1로 볼 때 둘째 순위의 비중이다.
 */
export const mergeRanks = <T extends Ranked>(
  first: readonly T[],
  second: readonly T[],
  weight: number,
): T[] => {
  const scores = new Map<string, number>()
  const add = (items: readonly T[], itemWeight: number) =>
    items.forEach(({key}, index) => {
      const score = itemWeight / (RANK_OFFSET + index + 1)
      scores.set(key, (scores.get(key) ?? 0) + score)
    })
  add(first, 1)
  add(second, weight)
  return uniqBy([...first, ...second], 'key').sort(
    (a, b) => scores.get(b.key)! - scores.get(a.key)!,
  )
}

/** items의 정해진 자리(0부터)에 끼워 넣는다. 이미 그보다 앞에 있으면 앞자리를 지킨다 */
export const insertAt = <T extends Ranked>(
  ranked: readonly T[],
  items: readonly T[],
  positions: readonly number[],
): T[] =>
  items.reduce<T[]>(
    (result, item, index) => {
      const position = positions[index]
      const current = result.findIndex(({key}) => key === item.key)
      const isAhead =
        position === undefined || (current !== -1 && current <= position)
      if (isAhead) return result
      const others = result.filter(({key}) => key !== item.key)
      return [...others.slice(0, position), item, ...others.slice(position)]
    },
    [...ranked],
  )
