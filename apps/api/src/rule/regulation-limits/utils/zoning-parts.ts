/**
 * 필지 도형과 용도지역 도형의 교차 면적을 구한다.
 * 브이월드 도형을 EPSG:5179(m)로 받으므로 면적 단위는 ㎡다. 측량 면적이 아니라 도형으로 추정한 값이다.
 */
import type {AreaGeometry, ParcelZonings, Position} from '@archi/types'
import Decimal from 'decimal.js'
import {groupBy, partition} from 'lodash'
import {intersection, union, type MultiPolygon} from 'polygon-clipping'
import {toZoningDistrict} from './zoning-districts'

/**
 * 경계 오차로 보는 조각의 상한. 두 값보다 모두 작아야 조각이다.
 * 법에 있는 기준이 아니라 도형 오차를 거르려고 정한 값이다. 연속지적도와 용도지역도의 경계가 조금씩 어긋나 생긴다.
 */
export const SLIVER_LIMIT_SQM = new Decimal(1)
export const SLIVER_LIMIT_PERCENT = new Decimal(1)

/** 필지 안에서 용도지역 하나가 차지하는 부분. */
export interface ZoningPart {
  /** 법정 용도지역명. 해석하지 못한 브이월드 표기는 그대로 둔다. */
  zoningDistrictName: string
  /** 필지 도형과 그 용도지역 도형의 교차 면적(㎡) */
  geometryAreaSqm: Decimal
}

export interface ParcelZoningParts {
  /** 필지 도형 면적(㎡) */
  parcelAreaSqm: Decimal
  /** 적용 방식 판정에 쓰는 부분. 넓은 순 */
  parts: ZoningPart[]
  /** 경계 오차로 보고 판정에서 뺀 조각. 넓은 순 */
  slivers: ZoningPart[]
  /** 용도지역 도형이 하나라도 덮은 필지 면적(㎡). 겹친 곳은 한 번만 센다. */
  coveredAreaSqm: Decimal
}

const toMultiPolygon = (geometry: AreaGeometry): MultiPolygon =>
  geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates

/** 신발끈 공식. 꼭짓점 순서(시계·반시계)와 무관하도록 절댓값을 쓴다. 닫힌 고리의 마지막 점은 첫 점과 같아 0이 더해진다. */
const ringArea = (ring: Position[]): Decimal =>
  ring
    .reduce((sum, [x1, y1], index) => {
      const [x2, y2] = ring[(index + 1) % ring.length]!
      return sum.plus(new Decimal(x1).mul(y2).minus(new Decimal(x2).mul(y1)))
    }, new Decimal(0))
    .abs()
    .div(2)

/** 바깥 고리 면적에서 구멍 면적을 뺀다. */
const polygonArea = ([outer, ...holes]: Position[][]): Decimal =>
  holes.reduce(
    (area, hole) => area.minus(ringArea(hole)),
    outer ? ringArea(outer) : new Decimal(0),
  )

export const multiPolygonArea = (multiPolygon: Position[][][]): Decimal =>
  multiPolygon.reduce(
    (area, polygon) => area.plus(polygonArea(polygon)),
    new Decimal(0),
  )

/** 브이월드 용도지역명(uname)을 법정 용도지역명으로 맞춘다. */
const zoneName = (uname: string): string =>
  toZoningDistrict(uname) ?? uname.trim()

const isSliver = (areaSqm: Decimal, parcelAreaSqm: Decimal): boolean =>
  areaSqm.lt(SLIVER_LIMIT_SQM) &&
  areaSqm.lt(parcelAreaSqm.mul(SLIVER_LIMIT_PERCENT).div(100))

export const zoningParts = (zonings: ParcelZonings): ParcelZoningParts => {
  const {parcel, zonings: areas} = zonings
  const site = toMultiPolygon(parcel.geometry)
  // 이름 없는 도형도 온다(서울 청운동 1). 어느 용도지역인지 모르므로 부분으로 세지 않는다.
  const named = areas.filter((area) => area.uname.trim() !== '')
  const byZone = groupBy(named, (area) => zoneName(area.uname))
  const parcelAreaSqm = multiPolygonArea(site)
  const touching = Object.entries(byZone)
    .map(([zoningDistrictName, sameZone]) => {
      const [first, ...rest] = sameZone.map((area) =>
        toMultiPolygon(area.geometry),
      )
      // 같은 용도지역 도형이 여럿이면 합친 뒤 자른다. 겹친 곳을 두 번 세지 않기 위함이다.
      const merged = union(first!, ...rest)
      const shape = intersection(site, merged)
      return {
        zoningDistrictName,
        geometryAreaSqm: multiPolygonArea(shape),
        shape,
      }
    })
    // bbox로 찾은 구역이라 필지에 닿지 않는 구역도 온다.
    .filter((part) => part.geometryAreaSqm.gt(0))
    .sort((a, b) => b.geometryAreaSqm.cmp(a.geometryAreaSqm))
  const [firstShape, ...restShapes] = touching.map(({shape}) => shape)
  const coveredAreaSqm = firstShape
    ? multiPolygonArea(union(firstShape, ...restShapes))
    : new Decimal(0)
  const [slivers, parts] = partition(
    touching.map(({zoningDistrictName, geometryAreaSqm}) => ({
      zoningDistrictName,
      geometryAreaSqm,
    })),
    (part) => isSliver(part.geometryAreaSqm, parcelAreaSqm),
  )
  return {parcelAreaSqm, parts, slivers, coveredAreaSqm}
}
