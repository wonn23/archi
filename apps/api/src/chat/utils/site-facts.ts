import type {ChatPlan} from '@archi/types'

/** 브이월드에서 읽은 대지 정보 가운데 답변에 쓰는 값 */
export interface SiteInfo {
  zones: {name: string; areaSqm: string | null}[]
  unknownZones: string[]
  siteAreaSqm: string | null
}

const toArea = (value: number | string): string =>
  `${Number(value).toLocaleString('ko-KR', {maximumFractionDigits: 4})}㎡`

const toZoneText = ({zones, unknownZones}: SiteInfo): string => {
  const isMixed = zones.length > 1
  const names = zones.map(({name, areaSqm}) =>
    isMixed && areaSqm ? `${name}(약 ${toArea(areaSqm)})` : name,
  )
  return [...names, ...unknownZones].join(', ')
}

/** 답변 AI에 알려 줄 대지와 건축계획을 한 줄씩 적는다. 대지 정보를 읽지 못했으면 site는 null이다. */
export const toSiteFacts = (
  site: SiteInfo | null,
  plan: ChatPlan = {},
): string[] => {
  const {
    buildingUse,
    groundFloors,
    siteArea,
    buildingArea,
    grossFloorArea,
    floorAreaForFar,
    parkingFloorArea,
  } = plan
  const area = siteArea || site?.siteAreaSqm
  const facts: [string, string | false | undefined | null][] = [
    ['용도지역', (site && toZoneText(site)) || '확인하지 못함'],
    ['대지면적', !!area && toArea(area)],
    ['건물 용도', buildingUse?.replace(/\s+/g, ' ').trim()],
    ['지상 층수', !!groundFloors && `${groundFloors}층`],
    ['건축면적', !!buildingArea && toArea(buildingArea)],
    ['연면적', !!grossFloorArea && toArea(grossFloorArea)],
    ['용적률 산정용 연면적', !!floorAreaForFar && toArea(floorAreaForFar)],
    ['주차장 면적', !!parkingFloorArea && toArea(parkingFloorArea)],
  ]
  return facts.flatMap(([name, value]) => (value ? [`${name}: ${value}`] : []))
}
