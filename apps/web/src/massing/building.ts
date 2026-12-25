/** 다이얼 값으로 세울 사각형 건물을 만든다. */
import type {Massing} from './dials'
import {mainAngles, type ParcelShape, type Shape} from './parcel'
import {
  largestRectangle,
  type Rectangle,
  rectangleArea,
  scaleToArea,
} from './rectangle'

export interface Placement {
  /** 건물의 방향과 가로세로 비율을 정하는 사각형 */
  base: Rectangle
  /** 띄운 범위에 들어가는 가장 큰 사각형의 면적(㎡). 들어갈 자리가 없으면 0 */
  maxArea: number
}

/** 띄운 범위가 바뀔 때만 다시 찾는다. 들어갈 자리가 없으면 필지 안의 사각형으로 모양만 정한다. */
export const findPlacement = (
  parcel: ParcelShape,
  range: Shape | null,
): Placement | null => {
  const angles = mainAngles(parcel)
  const inside = range && largestRectangle(range, angles)
  if (inside) return {base: inside, maxArea: rectangleArea(inside)}
  const base = largestRectangle(parcel.shape, angles)
  return base && {base, maxArea: 0}
}

export interface Building {
  first: Rectangle
  upper: Rectangle
  floors: number
  firstHeight: number
  floorHeight: number
  /** 사각형 전체가 띄운 범위 안에 있는지 */
  fits: boolean
}

export const toBuilding = (
  {base, maxArea}: Placement,
  {firstFloorArea, upperFloorArea}: Massing,
  {
    floors,
    floorHeight,
    firstFloorHeight,
  }: {floors: number; floorHeight: number; firstFloorHeight: number | null},
): Building => ({
  first: scaleToArea(base, firstFloorArea),
  upper: scaleToArea(base, upperFloorArea),
  floors,
  floorHeight,
  firstHeight: firstFloorHeight ?? floorHeight,
  fits: firstFloorArea <= maxArea,
})
