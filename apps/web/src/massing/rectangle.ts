/** 들어갈 수 있는 범위 안에서 가장 큰 사각형을 찾고, 건물 크기에 맞춰 줄인다. */
import {maxBy} from 'lodash'
import {type Point, segmentsOf, type Shape} from './parcel'

export interface Rectangle {
  center: Point
  width: number
  depth: number
  /** 가로변이 동쪽과 이루는 각(라디안) */
  angle: number
}

interface Box {
  x0: number
  x1: number
  y0: number
  y1: number
}

type Segment = [Point, Point]

/** 긴 쪽을 나누는 칸 수 */
const CELLS = 80
/** 사각형이 경계에 닿아도 안에 있는 것으로 보는 여유(m) */
const TOUCH = 1e-6

const rotate = ([x, y]: Point, angle: number): Point => {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
  return [x * cos - y * sin, x * sin + y * cos]
}

const boxArea = ({x0, x1, y0, y1}: Box): number => (x1 - x0) * (y1 - y0)

/** 가로줄이 도형 안에 있는 구간들 */
const spansAt = (segments: Segment[], y: number): Array<[number, number]> => {
  const crossings = segments
    .filter(([[, ay], [, by]]) => ay > y !== by > y)
    .map(([[ax, ay], [bx, by]]) => ax + ((bx - ax) * (y - ay)) / (by - ay))
    .sort((a, b) => a - b)
  return crossings.flatMap((x, index) =>
    index % 2 === 0 && crossings[index + 1] !== undefined
      ? [[x, crossings[index + 1]!] as [number, number]]
      : [],
  )
}

/** 선분이 사각형 안쪽을 지나는지 */
const crossesBox = ([[ax, ay], [bx, by]]: Segment, box: Box): boolean => {
  const {x0, x1, y0, y1} = box
  let from = 0
  let to = 1
  for (const [start, delta, low, high] of [
    [ax, bx - ax, x0 + TOUCH, x1 - TOUCH],
    [ay, by - ay, y0 + TOUCH, y1 - TOUCH],
  ] as const) {
    if (Math.abs(delta) < 1e-12) {
      if (start <= low || start >= high) return false
      continue
    }
    const [enter, leave] = [(low - start) / delta, (high - start) / delta]
    from = Math.max(from, Math.min(enter, leave))
    to = Math.min(to, Math.max(enter, leave))
  }
  return from < to
}

/** 가운데가 도형 안이고 경계가 사각형 안쪽을 지나지 않으면 사각형 전체가 도형 안에 있다. */
const isInside = (segments: Segment[], box: Box): boolean => {
  const {x0, x1, y0, y1} = box
  const [x, y] = [(x0 + x1) / 2, (y0 + y1) / 2]
  return (
    spansAt(segments, y).some(([start, end]) => start < x && x < end) &&
    !segments.some((segment) => crossesBox(segment, box))
  )
}

/** 격자에서 네 꼭짓점이 모두 안에 있는 칸만으로 만든 가장 큰 사각형 */
const largestGridBox = (segments: Segment[]): Box | null => {
  const points = segments.flat()
  const xs = points.map(([x]) => x)
  const ys = points.map(([, y]) => y)
  const [left, right] = [Math.min(...xs), Math.max(...xs)]
  const [bottom, top] = [Math.min(...ys), Math.max(...ys)]
  // 좁고 긴 땅도 짧은 쪽이 몇 칸은 되게 가로와 세로의 칸 크기를 따로 정한다.
  const dx = (right - left) / CELLS
  const dy = (top - bottom) / CELLS
  if (!(dx > 0 && dy > 0)) return null
  const rows = Array.from({length: CELLS + 1}, (_, row) => {
    // 가장자리 줄이 꼭짓점과 정확히 겹치지 않게 조금 안쪽을 본다.
    const y = Math.min(Math.max(bottom + row * dy, bottom + 1e-7), top - 1e-7)
    const spans = spansAt(segments, y)
    return Array.from({length: CELLS + 1}, (__, column) => {
      const x = left + column * dx
      return spans.some(([start, end]) => start <= x && x <= end)
    })
  })
  const heights = new Array<number>(CELLS).fill(0)
  let best: Box | null = null
  for (let row = 0; row < CELLS; row += 1) {
    const [low, high] = [rows[row]!, rows[row + 1]!]
    for (let column = 0; column < CELLS; column += 1) {
      const isFull =
        low[column] && low[column + 1] && high[column] && high[column + 1]
      heights[column] = isFull ? heights[column]! + 1 : 0
    }
    const stack: Array<{from: number; height: number}> = []
    for (let column = 0; column <= CELLS; column += 1) {
      const height = heights[column] ?? 0
      let from = column
      while (stack.length > 0 && stack.at(-1)!.height >= height) {
        const top = stack.pop()!
        from = top.from
        const box = {
          x0: left + from * dx,
          x1: left + column * dx,
          y0: bottom + (row + 1 - top.height) * dy,
          y1: bottom + (row + 1) * dy,
        }
        if (top.height > 0 && (!best || boxArea(box) > boxArea(best))) {
          best = box
        }
      }
      stack.push({from, height})
    }
  }
  return best
}

/** 칸 사이로 들어온 뾰족한 경계가 있으면 가운데를 향해 줄여 온전히 안에 들어가게 한다. */
const shrinkInside = (segments: Segment[], box: Box): Box | null => {
  const {x0, x1, y0, y1} = box
  const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2]
  for (let scale = 1; scale > 0.1; scale *= 0.97) {
    const smaller = {
      x0: cx + (x0 - cx) * scale,
      x1: cx + (x1 - cx) * scale,
      y0: cy + (y0 - cy) * scale,
      y1: cy + (y1 - cy) * scale,
    }
    if (isInside(segments, smaller)) return smaller
  }
  return null
}

/** 격자 때문에 남은 틈을 메우려고 네 변을 차례로 경계까지 민다. */
const growInside = (segments: Segment[], box: Box, reach: number): Box => {
  let grown = box
  for (const [edge, sign] of [
    ['x0', -1],
    ['x1', 1],
    ['y0', -1],
    ['y1', 1],
  ] as const) {
    let low = 0
    let high = reach
    for (let step = 0; step < 24; step += 1) {
      const middle = (low + high) / 2
      const next = {...grown, [edge]: grown[edge] + sign * middle}
      if (isInside(segments, next)) low = middle
      else high = middle
    }
    grown = {...grown, [edge]: grown[edge] + sign * low}
  }
  return grown
}

/** 범위 안에서 가장 큰 사각형. 격자로 찾은 근삿값이지만 항상 범위 안에 있다. */
export const largestRectangle = (
  shape: Shape,
  angles: number[],
): Rectangle | null => {
  const candidates = angles.flatMap((angle) => {
    const segments = shape.flatMap((polygon) =>
      polygon.flatMap((ring) =>
        segmentsOf(ring.map((point) => rotate(point, -angle))),
      ),
    )
    if (segments.length === 0) return []
    const found = largestGridBox(segments)
    const inside = found && shrinkInside(segments, found)
    if (!inside) return []
    const reach = Math.max(inside.x1 - inside.x0, inside.y1 - inside.y0)
    return [{angle, box: growInside(segments, inside, reach)}]
  })
  const best = maxBy(candidates, ({box}) => boxArea(box))
  if (!best) return null
  const {angle, box} = best
  const {x0, x1, y0, y1} = box
  return {
    center: rotate([(x0 + x1) / 2, (y0 + y1) / 2], angle),
    width: x1 - x0,
    depth: y1 - y0,
    angle,
  }
}

export const rectangleArea = ({width, depth}: Rectangle): number =>
  width * depth

/** 가로세로 비율과 가운데를 그대로 두고 면적만 맞춘다. */
export const scaleToArea = (rectangle: Rectangle, area: number): Rectangle => {
  const scale = Math.sqrt(area / rectangleArea(rectangle))
  const {width, depth} = rectangle
  return {...rectangle, width: width * scale, depth: depth * scale}
}

/** 네 꼭짓점(반시계 방향) */
export const cornersOf = ({
  center: [cx, cy],
  width,
  depth,
  angle,
}: Rectangle): Point[] =>
  (
    [
      [-width / 2, -depth / 2],
      [width / 2, -depth / 2],
      [width / 2, depth / 2],
      [-width / 2, depth / 2],
    ] as Point[]
  ).map((corner) => {
    const [x, y] = rotate(corner, angle)
    return [x + cx, y + cy]
  })
