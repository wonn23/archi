/** 조례가 기준을 나누는 구역에 대지가 드는지 판정한다. 어느 지자체의 구역인지는 알지 못한다. */
import type {ParkingRegion} from './rules'

interface Site {
  /** 법정동명 */
  address: string
  zoningDistricts: string[]
  inUrbanOrPlannedArea: boolean
}

type SiteTest = (site: Site) => boolean

const inEupMyeon: SiteTest = ({address}) =>
  address.split(/\s+/).some((word, index) => index > 0 && /[읍면]$/.test(word))

// 대지가 두 용도지역에 걸치거나 용도지역을 모르면 양쪽 구역이 모두 맞는다. 그때는 엔진이 확인필요로 둔다.
const inSome =
  (pattern: RegExp): SiteTest =>
  ({zoningDistricts}) =>
    zoningDistricts.length === 0 ||
    zoningDistricts.some((zone) => pattern.test(zone))

const outsideSome =
  (pattern: RegExp): SiteTest =>
  ({zoningDistricts}) =>
    zoningDistricts.length === 0 ||
    zoningDistricts.some((zone) => !pattern.test(zone))

const RESIDENTIAL_OR_COMMERCIAL = /(주거|상업)지역$/
const COMMERCIAL_OR_SEMI_RESIDENTIAL = /(상업|준주거)지역$/

const TESTS: Record<ParkingRegion, SiteTest> = {
  전체: () => true,
  동지역: (site) => !inEupMyeon(site),
  읍면지역: inEupMyeon,
  도시지역: ({inUrbanOrPlannedArea, zoningDistricts}) =>
    inUrbanOrPlannedArea || zoningDistricts.length === 0,
  관리지역: ({inUrbanOrPlannedArea}) => !inUrbanOrPlannedArea,
  계획관리지역: ({inUrbanOrPlannedArea, zoningDistricts}) =>
    !inUrbanOrPlannedArea && zoningDistricts.includes('계획관리지역'),
  보전관리지역: ({inUrbanOrPlannedArea, zoningDistricts}) =>
    !inUrbanOrPlannedArea && zoningDistricts.includes('보전관리지역'),
  생산관리지역: ({inUrbanOrPlannedArea, zoningDistricts}) =>
    !inUrbanOrPlannedArea && zoningDistricts.includes('생산관리지역'),
  주거상업지역: inSome(RESIDENTIAL_OR_COMMERCIAL),
  주거상업외지역: outsideSome(RESIDENTIAL_OR_COMMERCIAL),
  상업준주거지역: inSome(COMMERCIAL_OR_SEMI_RESIDENTIAL),
  상업준주거외지역: outsideSome(COMMERCIAL_OR_SEMI_RESIDENTIAL),
}

export const appliesToRegion = (region: ParkingRegion, site: Site): boolean =>
  TESTS[region](site)
