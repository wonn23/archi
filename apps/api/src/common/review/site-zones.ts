/** 대지의 용도지역을 교차 면적과 함께 정리한다. */
import {uniq} from 'lodash'
import type {ParcelZoningParts} from '@/rule/regulation-limits/utils/zoning-parts'
import {toZoningDistrict} from '@/rule/regulation-limits/utils/zoning-districts'

export interface SiteZone {
  name: string
  /** 도형으로 추정한 교차 면적(㎡). 모르면 null */
  areaSqm: string | null
}

/**
 * 토지이용계획·토지특성에서 읽은 용도지역에 도형의 교차 면적을 붙이고, 도형에서만 보이는 용도지역을 더한다.
 * 도형에서 경계 오차 조각으로만 나온 용도지역은 뺀다(건폐율·용적률 검토와 같은 기준).
 */
export const toSiteZones = (
  zoningDistricts: string[],
  geometry: ParcelZoningParts | null,
): SiteZone[] => {
  if (!geometry) return zoningDistricts.map((name) => ({name, areaSqm: null}))
  const {parts, slivers} = geometry
  const areas = new Map(
    parts
      .filter(({zoningDistrictName}) => toZoningDistrict(zoningDistrictName))
      .map((part) => [part.zoningDistrictName, part.geometryAreaSqm]),
  )
  const sliverNames = slivers.map(({zoningDistrictName}) => zoningDistrictName)
  return uniq([...areas.keys(), ...zoningDistricts])
    .filter((name) => areas.has(name) || !sliverNames.includes(name))
    .map((name) => ({
      name,
      areaSqm: areas.get(name)?.toDecimalPlaces(2).toString() ?? null,
    }))
}
