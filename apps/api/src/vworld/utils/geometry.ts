import type {AreaGeometry, Bbox} from '@archi/types'

/** 경계의 경계 상자. 모든 꼭짓점의 x·y 최솟값·최댓값이다(EPSG:5179). */
export const bboxOf = (geometry: AreaGeometry): Bbox => {
  const positions = geometry.coordinates.flat(
    geometry.type === 'Polygon' ? 1 : 2,
  ) as number[][]
  const lons = positions.map(([lon]) => lon)
  const lats = positions.map(([, lat]) => lat)
  return [
    Math.min(...lons),
    Math.min(...lats),
    Math.max(...lons),
    Math.max(...lats),
  ]
}
