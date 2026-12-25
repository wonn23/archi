/** 대지 안의 공지 검토 결과에서 그림에 쓸 거리를 고른다. */
import type {
  SetbackBoundary,
  SetbackBoundaryDistance,
  SetbackDistanceCase,
} from '@archi/types'
import {maxBy} from 'lodash'
import type {Side} from './parcel'

/** 사용자가 고른 경우와 직접 넣은 거리 */
export interface BoundaryChoice {
  /** 갈리는 경우 가운데 고른 것의 이름 */
  label: string | null
  /** 거리를 모를 때 직접 넣은 값(m) */
  meters: number | null
}

export type SetbackChoices = Record<SetbackBoundary, BoundaryChoice>

export const NO_CHOICE: BoundaryChoice = {label: null, meters: null}

export interface ResolvedDistance {
  /** 띄울 거리(m). 모르면 null이고 0m로 보지 않는다 */
  meters: number | null
  /** 거리를 알 수 없어 입력받아야 하는지 */
  needsInput: boolean
  selected: SetbackDistanceCase | null
}

/** 경우가 갈리면 가장 큰 거리로 시작한다. 거리를 모르면 사용자가 넣은 값을 쓴다. */
export const resolveDistance = (
  distance: SetbackBoundaryDistance | undefined,
  {label, meters}: BoundaryChoice,
): ResolvedDistance => {
  const cases = distance?.cases ?? []
  const selected =
    (label !== null && cases.find((item) => item.label === label)) ||
    maxBy(cases, (item) => (item.meters === null ? -1 : Number(item.meters))) ||
    null
  return selected && selected.meters !== null
    ? {meters: Number(selected.meters), needsInput: false, selected}
    : {meters, needsInput: true, selected}
}

/** 도로 쪽 변을 고르기 전에는 모든 변에 둘 중 큰 거리를, 고른 뒤에는 변마다 맞는 거리를 쓴다. */
export const sideDistance = (
  {id}: Side,
  roadSides: ReadonlySet<number>,
  frontage: number | null,
  adjacent: number | null,
): number => {
  const [road, neighbor] = [frontage ?? 0, adjacent ?? 0]
  if (roadSides.size === 0) return Math.max(road, neighbor)
  return roadSides.has(id) ? road : neighbor
}
