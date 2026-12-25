import {findLast} from 'lodash'
import {type PointerEvent, useEffect, useMemo, useRef, useState} from 'react'
import type {Building} from '@/massing/building'
import {
  type ParcelShape,
  type Point,
  segmentsOf,
  type Shape,
  type Side,
} from '@/massing/parcel'
import {
  buildingFloors,
  createProjection,
  pathOf,
  type Projection,
  rectangleRadius,
  type ViewMode,
} from '@/massing/projection'
import {cornersOf} from '@/massing/rectangle'
import {metersText} from '@/massing/format'

interface MassingDrawingProps {
  parcel: ParcelShape
  /** 띄우고 남은 범위. 계산하지 못했으면 null */
  range: Shape | null
  building: Building | null
  height: number
  mode: ViewMode
  azimuth: number
  roadSides: ReadonlySet<number>
  /** 목록에서 가리키고 있는 변 */
  activeSide: number | null
  label: string
  onRotate: (azimuth: number) => void
  onToggleSide: (id: number) => void
}

/** 이보다 많은 변에는 번호를 모두 적지 않는다. 글자가 겹쳐 읽을 수 없다. */
const MAX_NUMBERED_SIDES = 30
/** 이만큼 움직이기 전까지는 돌리기가 아니라 변 고르기로 본다(px) */
const DRAG_START = 4

/** 변의 길이를 따라 절반이 되는 곳 */
const middleOf = ({points, length}: Side): Point => {
  let left = length / 2
  for (const [[ax, ay], [bx, by]] of segmentsOf(points)) {
    const size = Math.hypot(bx - ax, by - ay)
    if (size >= left && size > 0) {
      const t = left / size
      return [ax + (bx - ax) * t, ay + (by - ay) * t]
    }
    left -= size
  }
  return points.at(-1)!
}

const shapePath = (shape: Shape, {project}: Projection): string =>
  shape
    .flatMap((polygon) =>
      polygon.map((ring) =>
        pathOf(
          ring.map((point) => project(point)),
          true,
        ),
      ),
    )
    .join('')

/** 건물 왼쪽에 세우는 높이 치수선 */
const HeightGuide = ({
  building,
  height,
  projection: {project},
}: {
  building: Building
  height: number
  projection: Projection
}) => {
  const {first, floors, firstHeight, floorHeight} = building
  const [left] = cornersOf(first).sort(
    (a, b) => project(a)[0] - project(b)[0],
  ) as [Point]
  const [x, bottom] = project(left)
  const top = project(left, height)[1]
  const guide = x - 16
  const levels = Array.from({length: floors + 1}, (_, index) =>
    index === 0 ? 0 : firstHeight + (index - 1) * floorHeight,
  )
  return (
    <g strokeWidth='1'>
      <path
        d={`M${guide} ${bottom}V${top}M${x} ${bottom}H${guide - 5}M${x} ${top}H${guide - 5}`}
      />
      {levels.map((level) => (
        <path key={level} d={`M${guide - 3} ${project(left, level)[1]}h6`} />
      ))}
      <text
        x={guide - 9}
        y={(top + bottom) / 2}
        textAnchor='end'
        dominantBaseline='middle'
      >
        <tspan x={guide - 9} dy='-0.6em'>
          {metersText(height)}
        </tspan>
        <tspan x={guide - 9} dy='1.3em'>
          {floors}F
        </tspan>
      </text>
    </g>
  )
}

/** 평면에서 건물의 가로세로 길이 */
const PlanSizes = ({
  building: {first},
  projection: {project},
}: {
  building: Building
  projection: Projection
}) => {
  const corners = cornersOf(first)
  const center = project(first.center)
  return [first.width, first.depth].map((size, index) => {
    const [ax, ay] = project(corners[index]!)
    const [bx, by] = project(corners[index + 1]!)
    // 벽 안쪽에 적어 변 번호와 겹치지 않게 한다.
    const [mx, my] = [(ax + bx) / 2, (ay + by) / 2]
    const far = Math.hypot(center[0] - mx, center[1] - my) || 1
    return (
      <text
        key={index}
        x={mx + ((center[0] - mx) / far) * Math.min(20, far * 0.6)}
        y={my + ((center[1] - my) / far) * Math.min(12, far * 0.6)}
        textAnchor='middle'
        dominantBaseline='middle'
      >
        {metersText(size, 1)}
      </text>
    )
  })
}

/** 홈 화면의 건물 선화와 같은 선과 음영으로, 실제 필지와 다이얼 값을 그린다. */
const MassingDrawing = ({
  parcel,
  range,
  building,
  height,
  mode,
  azimuth,
  roadSides,
  activeSide,
  label,
  onRotate,
  onToggleSide,
}: MassingDrawingProps) => {
  const frame = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(640)
  useEffect(() => {
    const element = frame.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.width > 0) {
        setWidth(Math.round(entry.contentRect.width))
      }
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const viewHeight = Math.round(Math.min(560, Math.max(320, width * 0.72)))
  const drag = useRef<{x: number; from: number; isMoving: boolean} | null>(null)
  const wasDragged = useRef(false)

  const projection = useMemo(
    () =>
      createProjection({
        mode,
        azimuth,
        width,
        height: viewHeight,
        radius: Math.max(
          parcel.radius,
          building ? rectangleRadius(building.first) : 0,
        ),
        buildingHeight: height,
        padding: width < 480 ? 36 : 52,
      }),
    [mode, azimuth, width, viewHeight, parcel, building, height],
  )
  const floors = useMemo(
    () => (building ? buildingFloors(building, projection) : []),
    [building, projection],
  )
  const {project, scale} = projection
  const isPlan = mode === '평면'

  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    wasDragged.current = false
    if (isPlan) return
    drag.current = {x: event.clientX, from: azimuth, isMoving: false}
  }
  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const current = drag.current
    if (!current) return
    const moved = event.clientX - current.x
    if (!current.isMoving) {
      if (Math.abs(moved) < DRAG_START) return
      current.isMoving = true
      wasDragged.current = true
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    onRotate(current.from + (moved * Math.PI) / 360)
  }
  const endDrag = () => {
    drag.current = null
  }

  const northward: Point = isPlan
    ? [0, -1]
    : [-Math.sin(azimuth), -Math.cos(azimuth) * 0.53]
  const northLength = Math.hypot(...northward)
  const [nx, ny] = [
    (northward[0] / northLength) * 16,
    (northward[1] / northLength) * 16,
  ]
  const isNumbered = parcel.sides.length <= MAX_NUMBERED_SIDES
  const scaleMeters =
    findLast([1, 2, 5, 10, 20, 50, 100, 200], (size) => size * scale <= 90) ?? 1

  const [centerX, centerY] = project([0, 0])
  const sideNumbers = parcel.sides.map((side) => {
    const {id} = side
    const isRoad = roadSides.has(id)
    if (!isNumbered && !isRoad && activeSide !== id) return null
    const [x, y] = project(middleOf(side))
    const away = Math.hypot(x - centerX, y - centerY) || 1
    const [gapX, gapY] = isRoad ? [32, 18] : [16, 14]
    return (
      <text
        key={id}
        x={x + ((x - centerX) / away) * gapX}
        y={y + ((y - centerY) / away) * gapY}
        textAnchor='middle'
        dominantBaseline='middle'
        className={isRoad ? 'strong' : undefined}
      >
        {isRoad ? `도로 ${id + 1}` : id + 1}
      </text>
    )
  })

  return (
    <div ref={frame} className='massing-drawing min-w-0'>
      <svg
        role='img'
        aria-label={label}
        className={`block w-full touch-pan-y select-none ${isPlan ? '' : 'cursor-grab active:cursor-grabbing'}`}
        width={width}
        height={viewHeight}
        viewBox={`0 0 ${width} ${viewHeight}`}
        fill='none'
        stroke='currentColor'
        strokeLinejoin='round'
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={() => {
          if (!drag.current?.isMoving) endDrag()
        }}
      >
        <path
          d={shapePath(parcel.shape, projection)}
          fill='var(--ant-color-bg-container)'
          fillRule='evenodd'
          strokeWidth='1'
        />
        {range && range.length > 0 && range !== parcel.shape && (
          <path
            d={shapePath(range, projection)}
            fill='var(--ant-color-primary-bg)'
            fillOpacity='.45'
            fillRule='evenodd'
            strokeDasharray='5 4'
            strokeWidth='1'
          />
        )}
        {parcel.sides.map((side) => {
          const {id, points} = side
          const path = pathOf(points.map((point) => project(point)))
          const isRoad = roadSides.has(id)
          const isActive = activeSide === id
          return (
            <g key={id}>
              {(isRoad || isActive) && (
                <path
                  d={path}
                  strokeWidth={isRoad ? 5 : 3}
                  strokeLinecap='round'
                />
              )}
              <path
                d={path}
                className='massing-side cursor-pointer'
                strokeWidth='22'
                strokeLinecap='round'
                pointerEvents='stroke'
                onClick={() => {
                  if (!wasDragged.current) onToggleSide(id)
                }}
              />
            </g>
          )
        })}
        <g pointerEvents='none'>
          {/* 3D에서는 건물 뒤의 변 번호가 지붕 위에 떠 보이지 않게 건물보다 먼저 그린다. */}
          {!isPlan && sideNumbers}
          {floors.map(({floor, walls, roof}) => (
            <g
              key={floor}
              strokeWidth='1.1'
              stroke={
                building?.fits
                  ? undefined
                  : 'var(--ant-color-warning-text-active)'
              }
            >
              {!isPlan &&
                walls.map(({path, windows, isLeft}) => (
                  <g key={path}>
                    <path
                      d={path}
                      fill={
                        isLeft
                          ? 'var(--ant-color-bg-layout)'
                          : 'var(--ant-color-primary-bg-hover)'
                      }
                    />
                    <path
                      d={windows}
                      strokeWidth='.7'
                      fill='var(--ant-color-bg-container)'
                    />
                  </g>
                ))}
              {(!isPlan || floor <= 2) && (
                <path
                  d={roof}
                  fill={
                    isPlan && floor === 1
                      ? 'var(--ant-color-bg-layout)'
                      : 'var(--ant-color-bg-container)'
                  }
                />
              )}
            </g>
          ))}
          {building && !isPlan && (
            <HeightGuide
              building={building}
              height={height}
              projection={projection}
            />
          )}
          {building && isPlan && (
            <PlanSizes building={building} projection={projection} />
          )}
          {isPlan && sideNumbers}
          <g transform='translate(34 38)'>
            <path d={`M${-nx} ${-ny}L${nx} ${ny}`} strokeWidth='1.2' />
            <circle cx={nx} cy={ny} r='3' fill='currentColor' />
            <text
              x={nx * 1.7}
              y={ny * 1.7}
              textAnchor='middle'
              dominantBaseline='middle'
            >
              N
            </text>
          </g>
          <g
            transform={`translate(${width - 16 - scaleMeters * scale} ${viewHeight - 14})`}
          >
            <path d={`M0 -5V0H${scaleMeters * scale}V-5`} strokeWidth='1.2' />
            <text x={(scaleMeters * scale) / 2} y='-8' textAnchor='middle'>
              {scaleMeters}m
            </text>
          </g>
        </g>
      </svg>
    </div>
  )
}

export default MassingDrawing
