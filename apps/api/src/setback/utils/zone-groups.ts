/** 별표가 '상업지역'처럼 묶어 부르는 용도지역. */
import type {ZoningDistrict} from '@/rule/regulation-limits/utils/zoning-districts'

export const EXCLUSIVE_RESIDENTIAL_ZONES: ZoningDistrict[] = [
  '제1종전용주거지역',
  '제2종전용주거지역',
]

export const GENERAL_RESIDENTIAL_ZONES: ZoningDistrict[] = [
  '제1종일반주거지역',
  '제2종일반주거지역',
  '제3종일반주거지역',
]

export const COMMERCIAL_ZONES: ZoningDistrict[] = [
  '중심상업지역',
  '일반상업지역',
  '근린상업지역',
  '유통상업지역',
]

export const INDUSTRIAL_ZONES: ZoningDistrict[] = [
  '전용공업지역',
  '일반공업지역',
  '준공업지역',
]

const GROUPS: Array<{name: string; zones: string[]}> = [
  {name: '전용주거지역', zones: EXCLUSIVE_RESIDENTIAL_ZONES},
  {name: '일반주거지역', zones: GENERAL_RESIDENTIAL_ZONES},
  {name: '상업지역', zones: COMMERCIAL_ZONES},
  {name: '공업지역', zones: INDUSTRIAL_ZONES},
]

/** 묶음이 모두 들어 있으면 묶음 이름으로 줄인다(예: 상업지역 네 가지 → 상업지역). */
export const zoneGroupNames = (zones: string[]): string[] => {
  const groups = GROUPS.filter((group) =>
    group.zones.every((zone) => zones.includes(zone)),
  )
  const grouped = groups.flatMap((group) => group.zones)
  return [
    ...groups.map(({name}) => name),
    ...zones.filter((zone) => !grouped.includes(zone)),
  ]
}
