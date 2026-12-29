/** 필지와 건물의 좌표(m)를 화면 좌표(px)로 바꾼다. 3D는 위에서 비스듬히 내려다본 평행 투영이다. */
import {clamp} from 'lodash'
import type {Building} from './building'
import {distanceOf, type Point} from './parcel'
import {cornersOf, type Rectangle} from './rectangle'

export type ViewMode = '3D' | '평면'

export type Project = (point: Point, height?: number) => Point

/** 내려다보는 각도 */
const ELEVATION = (32 * Math.PI) / 180

export interface Projection {
  project: Project
  /** 1m의 화면 길이(px) */
  scale: number
  /** 보는 방향(라디안). 평면은 북쪽이 위다 */
  azimuth: number
}

export const createProjection = (params: {
  mode: ViewMode
  azimuth: number
  width: number
  height: number
  radius: number
  buildingHeight: number
  padding: number
}): Projection => {
  const {mode, width, height, radius, buildingHeight, padding} = params
  const isPlan = mode === '평면'
  const azimuth = isPlan ? 0 : params.azimuth
  const [flat, tall] = isPlan
    ? [1, 0]
    : [Math.sin(ELEVATION), Math.cos(ELEVATION)]
  // 돌려도 크기가 바뀌지 않게 필지를 감싸는 원을 기준으로 맞춘다.
  const needed = 2 * radius * flat + buildingHeight * tall
  const scale = Math.min(
    (width - 2 * padding) / (2 * radius),
    (height - 2 * padding) / needed,
  )
  const baseY = height / 2 + (buildingHeight * tall * scale) / 2
  const [cos, sin] = [Math.cos(azimuth), Math.sin(azimuth)]
  return {
    scale,
    azimuth,
    project: ([x, y], z = 0) => [
      width / 2 + (x * cos - y * sin) * scale,
      baseY - ((x * sin + y * cos) * flat + z * tall) * scale,
    ],
  }
}

export const pathOf = (points: Point[], isClosed = false): string =>
  points
    .map(
      ([x, y], index) =>
        `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`,
    )
    .join('') + (isClosed ? 'Z' : '')

export interface WallView {
  path: string
  /** 창문을 모은 선 */
  windows: string
  /** 왼쪽을 향한 벽인지. 두 벽의 음영을 나눈다 */
  isLeft: boolean
}

export interface FloorView {
  floor: number
  walls: WallView[]
  roof: string
}

const BAY = 3.2
const MAX_BAYS = 16

const between = ([ax, ay]: Point, [bx, by]: Point, t: number): Point => [
  ax + (bx - ax) * t,
  ay + (by - ay) * t,
]

const windowPath = (
  project: Project,
  [from, to]: [Point, Point],
  low: number,
  floorHeight: number,
): string => {
  const bays = clamp(Math.round(distanceOf(from, to) / BAY), 1, MAX_BAYS)
  const [bottom, top] = [low + floorHeight * 0.26, low + floorHeight * 0.8]
  return Array.from({length: bays}, (_, index) => {
    const [a, b] = [0.18, 0.82].map((t) =>
      between(from, to, (index + t) / bays),
    ) as [Point, Point]
    return pathOf(
      [
        project(a, bottom),
        project(b, bottom),
        project(b, top),
        project(a, top),
      ],
      true,
    )
  }).join('')
}

/** 보는 쪽을 향한 벽만 아래층부터 그린다. */
export const buildingFloors = (
  building: Building,
  {project, azimuth}: Projection,
): FloorView[] => {
  const {first, upper, floors, firstHeight, floorHeight} = building
  const [cos, sin] = [Math.cos(azimuth), Math.sin(azimuth)]
  return Array.from({length: floors}, (_, index) => {
    const corners = cornersOf(index === 0 ? first : upper)
    const low = index === 0 ? 0 : firstHeight + (index - 1) * floorHeight
    const tall = index === 0 ? firstHeight : floorHeight
    const walls = corners.flatMap((from, corner): WallView[] => {
      const to = corners[(corner + 1) % corners.length]!
      // 반시계 방향으로 도는 벽의 바깥 방향
      const [nx, ny] = [to[1] - from[1], from[0] - to[0]]
      if (nx * sin + ny * cos >= -1e-9) return []
      return [
        {
          path: pathOf(
            [
              project(from, low),
              project(to, low),
              project(to, low + tall),
              project(from, low + tall),
            ],
            true,
          ),
          windows: windowPath(project, [from, to], low, tall),
          isLeft: nx * cos - ny * sin < 0,
        },
      ]
    })
    return {
      floor: index + 1,
      walls,
      roof: pathOf(
        corners.map((corner) => project(corner, low + tall)),
        true,
      ),
    }
  })
}

/** 그림을 맞출 때 쓰는 건물의 가장 먼 꼭짓점 거리(m) */
export const rectangleRadius = (rectangle: Rectangle): number =>
  Math.max(...cornersOf(rectangle).map((corner) => distanceOf([0, 0], corner)))
