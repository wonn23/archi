import type {Position} from '@archi/types'
import {describe, expect, it} from 'vitest'
import {
  buildableShape,
  mainAngles,
  type ParcelShape,
  type Point,
  segmentsOf,
  shapeArea,
  toParcelShape,
} from './parcel'
import {
  cornersOf,
  largestRectangle,
  rectangleArea,
  scaleToArea,
} from './rectangle'

const parcel = (...ring: Position[]): ParcelShape =>
  toParcelShape({
    type: 'MultiPolygon',
    // 실제 응답처럼 큰 좌표를 쓴다.
    coordinates: [
      [[...ring, ring[0]!].map(([x, y]) => [x + 1_000_000, y + 1_800_000])],
    ],
  })!

const SQUARE = parcel([0, 0], [40, 0], [40, 30], [0, 30])
/** 모퉁이가 파인 땅 */
const NOTCHED = parcel([0, 0], [40, 0], [40, 30], [25, 30], [25, 12], [0, 12])
const SLANTED = parcel([0, 0], [38, 9], [30, 41], [-6, 28])

/** 점에서 선분까지의 거리 */
const gap = ([x, y]: Point, [[ax, ay], [bx, by]]: [Point, Point]): number => {
  const [dx, dy] = [bx - ax, by - ay]
  const ratio = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)
  const t = Math.min(1, Math.max(0, ratio))
  return Math.hypot(x - ax - t * dx, y - ay - t * dy)
}

/** 띄운 범위 계산과 상관없이, 건물 둘레에서 필지 경계까지의 가장 짧은 거리를 직접 잰다. */
const closestGap = (parcelShape: ParcelShape, distance: number): number => {
  const range = buildableShape(parcelShape, () => distance)!
  const corners = cornersOf(largestRectangle(range, mainAngles(parcelShape))!)
  const edges = parcelShape.sides.flatMap(({points}) => segmentsOf(points))
  const wall = segmentsOf([...corners, corners[0]!]).flatMap(
    ([[ax, ay], [bx, by]]) =>
      Array.from({length: 50}, (_, index): Point => {
        const t = index / 50
        return [ax + (bx - ax) * t, ay + (by - ay) * t]
      }),
  )
  return Math.min(
    ...wall.flatMap((point) => edges.map((edge) => gap(point, edge))),
  )
}

describe('필지의 변', () => {
  it('바깥을 향한 방위와 길이를 준다', () => {
    expect(
      SQUARE.sides.map(({direction, length}) => [direction, length]),
    ).toEqual(
      expect.arrayContaining([
        ['남', 40],
        ['동', 30],
        ['북', 40],
        ['서', 30],
      ]),
    )
  })

  it('조금 꺾인 선분은 한 변으로 묶고, 처음과 끝에 걸친 변도 나누지 않는다', () => {
    const bent = parcel([20, -1], [40, 0], [40, 30], [0, 30], [0, 0])
    expect(bent.sides).toHaveLength(4)
    expect(bent.sides.find(({direction}) => direction === '남')?.length).toBe(
      2 * Math.hypot(20, 1),
    )
  })
})

describe('띄운 범위', () => {
  it('모든 변에서 같은 거리를 띄운다', () => {
    expect(shapeArea(buildableShape(SQUARE, () => 3)!)).toBeCloseTo(34 * 24, 0)
  })

  it('도로 쪽 변과 나머지 변의 거리를 다르게 적용한다', () => {
    const range = buildableShape(SQUARE, ({direction}) =>
      direction === '남' ? 3 : 2,
    )!
    expect(shapeArea(range)).toBeCloseTo(36 * 25, 0)
  })

  it('거리가 0이면 필지 그대로, 너무 크면 빈 범위다', () => {
    expect(buildableShape(SQUARE, () => 0)).toBe(SQUARE.shape)
    expect(buildableShape(SQUARE, () => 16)).toEqual([])
    expect(largestRectangle([], mainAngles(SQUARE))).toBeNull()
  })
})

describe('사각형 건물', () => {
  it('네모난 땅에서는 띄운 범위를 거의 다 쓴다', () => {
    const range = buildableShape(SQUARE, () => 3)!
    const found = largestRectangle(range, mainAngles(SQUARE))!
    expect(rectangleArea(found)).toBeCloseTo(34 * 24, 0)
  })

  it.each([
    ['네모난 땅', SQUARE],
    ['모퉁이가 파인 땅', NOTCHED],
    ['비스듬한 땅', SLANTED],
  ])('%s에서 사각형 전체가 띄운 범위 안에 있다', (_, shape) => {
    for (const distance of [0.5, 2, 3]) {
      expect(closestGap(shape, distance)).toBeGreaterThan(distance - 0.001)
    }
  })

  it('면적을 맞춰 줄여도 비율과 가운데는 그대로다', () => {
    const found = largestRectangle(SLANTED.shape, mainAngles(SLANTED))!
    const small = scaleToArea(found, 100)
    expect(rectangleArea(small)).toBeCloseTo(100)
    expect(small.width / small.depth).toBeCloseTo(found.width / found.depth)
    expect(small.center).toEqual(found.center)
  })
})
