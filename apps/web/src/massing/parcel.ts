/** 필지 경계를 그림과 배치 계산에 쓰는 모양으로 바꾼다. 좌표는 m이고 x는 동쪽, y는 북쪽이다. */
import type {AreaGeometry} from '@archi/types'
import {maxBy, sumBy} from 'lodash'
import polygonClipping, {type MultiPolygon} from 'polygon-clipping'

export type Point = [number, number]
export type Shape = MultiPolygon

/** 꺾임이 작은 선분을 묶은 변. 도로 쪽인지를 이 단위로 고른다. */
export interface Side {
  id: number
  /** 이어진 꼭짓점 */
  points: Point[]
  length: number
  /** 땅 바깥을 향한 방위(예: '남동') */
  direction: string
}

export interface ParcelShape {
  shape: Shape
  sides: Side[]
  /** 도형 면적(㎡). 대장 면적과 조금 다를 수 있다 */
  area: number
  /** 도형 중심에서 가장 먼 꼭짓점까지의 거리(m) */
  radius: number
}

/** 이 각도(도) 이하로 꺾인 선분은 한 변으로 본다. 곡선 도로와 측량점을 하나로 묶는다. */
const SAME_SIDE_DEGREES = 15
const DIRECTIONS = ['동', '북동', '북', '북서', '서', '남서', '남', '남동']

export const distanceOf = ([ax, ay]: Point, [bx, by]: Point): number =>
  Math.hypot(bx - ax, by - ay)

export const segmentsOf = (points: Point[]): Array<[Point, Point]> =>
  points.slice(1).map((point, index) => [points[index]!, point])

const signedArea = (ring: Point[]): number =>
  sumBy(segmentsOf(ring), ([[ax, ay], [bx, by]]) => ax * by - bx * ay) / 2

export const shapeArea = (shape: Shape): number =>
  sumBy(shape, ([outer, ...holes]) =>
    outer
      ? Math.abs(signedArea(outer)) -
        sumBy(holes, (hole) => Math.abs(signedArea(hole)))
      : 0,
  )

/** 두 방향이 이루는 각(0~180도) */
const turnDegrees = (a: number, b: number): number => {
  const turn = (Math.abs(a - b) * 180) / Math.PI
  return turn > 180 ? 360 - turn : turn
}

const heading = ([[ax, ay], [bx, by]]: [Point, Point]): number =>
  Math.atan2(by - ay, bx - ax)

/** 고리 하나를 변으로 묶는다. isHole이면 땅 바깥이 고리 안쪽이다. */
const ringSides = (ring: Point[], isHole: boolean): Omit<Side, 'id'>[] => {
  const segments = segmentsOf(ring).filter(([a, b]) => distanceOf(a, b) > 1e-6)
  const corner = segments.findIndex(
    (segment, index) =>
      turnDegrees(heading(segments.at(index - 1)!), heading(segment)) >
      SAME_SIDE_DEGREES,
  )
  // 꺾인 곳부터 시작해야 고리의 처음과 끝에 걸친 변이 둘로 나뉘지 않는다.
  const start = Math.max(0, corner)
  const ordered = [...segments.slice(start), ...segments.slice(0, start)]
  const groups: Array<Array<[Point, Point]>> = []
  ordered.forEach((segment, index) => {
    const previous = ordered[index - 1]
    if (
      previous &&
      turnDegrees(heading(previous), heading(segment)) <= SAME_SIDE_DEGREES
    ) {
      groups.at(-1)!.push(segment)
    } else groups.push([segment])
  })
  const isCounterClockwise = signedArea(ring) > 0
  const sign = isCounterClockwise !== isHole ? 1 : -1
  return groups.map((group) => {
    const [[ax, ay]] = group[0]!
    const [, [bx, by]] = group.at(-1)!
    // 반시계 방향으로 돌면 진행 방향의 오른쪽이 바깥이다.
    const outward = Math.atan2(-(bx - ax) * sign, (by - ay) * sign)
    const index = Math.round((outward * 4) / Math.PI + 8) % 8
    return {
      points: [group[0]![0], ...group.map(([, end]) => end)],
      length: sumBy(group, ([a, b]) => distanceOf(a, b)),
      direction: DIRECTIONS[index]!,
    }
  })
}

/** 큰 좌표를 그대로 쓰면 도형을 자를 때 오차가 커지므로 필지의 가운데를 원점으로 옮긴다. */
export const toParcelShape = (geometry: AreaGeometry): ParcelShape | null => {
  const polygons =
    geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
  const points = polygons.flat(2)
  if (points.length < 4) return null
  const xs = points.map(([x]) => x)
  const ys = points.map(([, y]) => y)
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2
  const shape: Shape = polygons.map((polygon) =>
    polygon.map((ring) => ring.map(([x, y]): Point => [x - cx, y - cy])),
  )
  const area = shapeArea(shape)
  if (!(area > 0)) return null
  return {
    shape,
    sides: shape
      .flatMap((polygon) =>
        polygon.flatMap((ring, index) => ringSides(ring, index > 0)),
      )
      .map((side, id) => ({id, ...side})),
    area,
    radius: Math.max(
      ...shape.flat(2).map((point) => distanceOf([0, 0], point)),
    ),
  }
}

/** 선분에서 거리 안에 있는 영역(양 끝이 둥근 띠). 둥근 끝은 원에 외접하는 다각형으로 그려 거리가 모자라지 않게 한다. */
const stadium = ([a, b]: [Point, Point], distance: number): Point[] => {
  const steps = 8
  const outer = distance / Math.cos(Math.PI / steps / 2)
  const angle = heading([a, b])
  const arc = ([x, y]: Point, from: number) => {
    const at = (radius: number, step: number): Point => {
      const turn = angle + from + (step * Math.PI) / steps
      return [x + radius * Math.cos(turn), y + radius * Math.sin(turn)]
    }
    return [
      at(distance, 0),
      ...Array.from({length: steps}, (_, index) => at(outer, index + 0.5)),
      at(distance, steps),
    ]
  }
  const ring = [...arc(a, Math.PI / 2), ...arc(b, -Math.PI / 2)]
  return [...ring, ring[0]!]
}

/**
 * 변마다 정한 거리만큼 띄우고 남은 부분. 남는 곳이 없으면 빈 배열, 계산하지 못했으면 null
 */
export const buildableShape = (
  {shape, sides}: ParcelShape,
  distanceFor: (side: Side) => number,
): Shape | null => {
  // 거의 겹치는 선이 많으면 라이브러리가 실패할 수 있어, 거리를 아주 조금 늘려 다시 해 본다.
  for (const extra of [0, 0.001, 0.003]) {
    const bands = sides.flatMap((side) => {
      const distance = distanceFor(side)
      return distance > 0
        ? segmentsOf(side.points).map((segment) => [
            stadium(segment, distance + extra),
          ])
        : []
    })
    if (bands.length === 0) return shape
    try {
      return polygonClipping.difference(shape, ...bands)
    } catch {
      continue
    }
  }
  return null
}

/** 건물 방향의 후보로 쓸 긴 선분의 각도(라디안). 직각으로 돌린 것은 같은 방향으로 본다. */
export const mainAngles = ({sides}: ParcelShape, count = 8): number[] => {
  const quarter = Math.PI / 2
  const segments = sides
    .flatMap(({points}) => segmentsOf(points))
    .map((segment) => ({
      length: distanceOf(...segment),
      angle: ((heading(segment) % quarter) + quarter) % quarter,
    }))
    .sort((a, b) => b.length - a.length)
  const angles: number[] = []
  for (const {angle} of segments) {
    const isKnown = angles.some((known) => {
      const gap = Math.abs(known - angle)
      return Math.min(gap, quarter - gap) < Math.PI / 180
    })
    if (!isKnown) angles.push(angle)
    if (angles.length === count) break
  }
  return angles
}

/** 가장 긴 변의 바깥 방향. 3D 그림을 처음 볼 때의 기준으로 쓴다. */
export const longestSide = ({sides}: ParcelShape): Side | undefined =>
  maxBy(sides, 'length')
