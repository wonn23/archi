/** 여러 조례의 별표에 똑같이 나오는 계산식·용도 묶음·확인 사유. 지자체마다 다른 값은 각 조례 파일에만 쓴다. */
import {narrowerUses} from '@/parking-requirements/utils/building-uses'
import type {
  AreaBand,
  ParkingFormula,
  ParkingRegion,
  ReviewCondition,
} from '@/parking-requirements/utils/rules'
import DECREE from './decree'
import type {ParkingStandardItem} from './definition'

type AreaFormula = Extract<ParkingFormula, {kind: '면적구간'}>

export const byBands = (...bands: AreaBand[]): AreaFormula => ({
  kind: '면적구간',
  bands,
})

/** 시설면적 sqm㎡당 1대 */
export const perSqm = (sqm: string): AreaFormula =>
  byBands({overSqm: '0', baseSpaces: '0', sqmPerSpace: sqm})

/** 면적이 at㎡ '이상'이면 시설면적 전체를 largeSqm㎡당 1대로 계산한다. */
export const perSqmFrom = (
  sqm: string,
  at: string,
  largeSqm: string,
): AreaFormula =>
  byBands(
    {overSqm: '0', baseSpaces: '0', sqmPerSpace: sqm},
    {
      overSqm: at,
      inclusive: true,
      baseSpaces: `${at}/${largeSqm}`,
      sqmPerSpace: largeSqm,
    },
  )

/** from㎡ 초과 to㎡ 이하는 1대, to㎡를 넘으면 넘는 sqm㎡마다 1대를 더한다. */
export const detachedHouse = (
  from: string,
  to: string,
  sqm: string,
): AreaFormula =>
  byBands(
    {overSqm: from, baseSpaces: '1', sqmPerSpace: null},
    {overSqm: to, baseSpaces: '1', sqmPerSpace: sqm},
  )

export const EXEMPT: ParkingFormula = {kind: '면제'}
export const BY_HOUSEHOLDS: ParkingFormula = {
  kind: '별도기준',
  note: '세대수와 세대별 전용면적이 있어야 대수를 정할 수 있습니다. 시설면적만으로는 산출하지 않습니다.',
}
export const BY_SEATS: ParkingFormula = {
  kind: '별도기준',
  note: '홀·타석·정원 수가 있어야 대수를 정할 수 있습니다. 시설면적만으로는 산출하지 않습니다.',
}
export const BY_ROOMS: ParkingFormula = {
  kind: '별도기준',
  note: '객실(호실) 수가 있어야 대수를 정할 수 있습니다. 시설면적만으로는 산출하지 않습니다.',
}

export const GENERAL_USES = [
  '문화 및 집회시설',
  '종교시설',
  '판매시설',
  '운수시설',
  '의료시설',
  '운동시설',
  '업무시설',
  '방송통신시설 방송국',
  '장례시설',
]
/** 별표가 GENERAL_USES에서 빼는 시설 */
export const GENERAL_EXCLUDED = [
  '관람장',
  '정신병원',
  '요양병원',
  '격리병원',
  '골프장',
  '골프연습장',
  '옥외수영장',
  '외국공관',
  '오피스텔',
]
export const NEIGHBORHOOD_AND_LODGING = [
  '제1종 근린생활시설',
  '제2종 근린생활시설',
  '숙박시설',
]
/** 건축법 시행령 별표 1 제3호바목 및 사목(공중화장실·대피소·지역아동센터는 빼지 않음) */
export const PUBLIC_NEIGHBORHOOD = [
  '제1종 근린생활시설 바목',
  '마을회관',
  '마을공동작업소',
  '마을공동구판장',
]
/** 건축법 시행령 별표 1 제3호바목 및 사목 전부 */
export const ALL_PUBLIC_NEIGHBORHOOD = [
  ...PUBLIC_NEIGHBORHOOD,
  '공중화장실',
  '대피소',
  '지역아동센터',
]
export const MULTI_HOUSEHOLD = ['다가구주택', '공동주택', '오피스텔']
export const SEATED = ['골프장', '골프연습장', '옥외수영장', '관람장']
export const INDUSTRIAL = ['수련시설', '공장', '발전시설']

const EXEMPT_USES = [
  '변전소',
  '양수장',
  '정수장',
  '대피소',
  '공중화장실',
  '수도원',
  '수녀원',
  '제실',
  '사당',
  '동물 및 식물 관련 시설',
]
const EXEMPT_EXCLUDED = ['도축장', '도계장']

export const ALL_MANAGEMENT_ZONES = [
  '보전관리지역',
  '생산관리지역',
  '계획관리지역',
]

/** 비고 제1호: 부설주차장을 설치하지 않을 수 있는 시설물 */
export const exemption = (
  facilityText: string,
  criteriaText: string,
): ParkingStandardItem => ({
  key: '비고 제1호',
  uses: EXEMPT_USES,
  excludedUses: EXEMPT_EXCLUDED,
  formula: EXEMPT,
  facilityText,
  criteriaText,
})

const isNarrower = (name: string, uses: string[]): boolean =>
  uses.some((use) => narrowerUses(use).some(([narrower]) => narrower === name))

interface DecreeOptions {
  /** 이 호만 가져온다. 없으면 전부 */
  keys?: string[]
  /** 조례가 따로 정해 시행령 기준에서 빼는 용도 */
  without?: string[]
  region?: ParkingRegion
  /** 시행령으로 산정한 대수에 곱하는 비율(예: '1/2') */
  multiplier?: string
}

/** 조례가 시행령 별표 1을 따른다고 정한 항목. 조례 조문과 시행령을 함께 근거로 적는다. */
export const fromDecree = (
  article: string,
  {keys, without = [], region, multiplier}: DecreeOptions = {},
): ParkingStandardItem[] =>
  DECREE.items
    .filter(({key}) => !keys || keys.includes(key))
    .map(({key, uses, excludedUses = [], formula, ...item}) => ({
      ...item,
      formula:
        multiplier && formula.kind === '면적구간'
          ? {...formula, multiplier}
          : formula,
      key: `영 별표 1 ${key}`,
      article: `${article},`,
      region,
      uses: uses.filter((use) => !without.includes(use)),
      excludedUses: [
        ...excludedUses,
        ...without.filter(
          (name) => !uses.includes(name) && isNarrower(name, uses),
        ),
      ],
    }))
    .filter(({uses}) => uses.length > 0)

export const MONASTERY_CONDITION: ReviewCondition = {
  uses: ['수도원', '수녀원', '제실', '사당'],
  belowSqm: '500',
  note: '별표는 종교시설 중 수도원·수녀원·제실·사당을 면제합니다. 500㎡ 미만이면 제2종 근린생활시설이라 면제되는지 확인해야 합니다.',
}
export const NO_EXEMPTION_CONDITION: ReviewCondition = {
  uses: EXEMPT_USES,
  exceptUses: EXEMPT_EXCLUDED,
  note: '조례 별표에는 설치하지 않을 수 있는 시설물이 적혀 있지 않습니다. 시행령 별표 1 비고 제1호의 면제가 적용되는지 확인해야 합니다.',
}
export const NURSING_HOSPITAL_CONDITION: ReviewCondition = {
  uses: ['요양병원'],
  note: "조례 별표는 의료시설에서 빼는 시설을 '요양병원'이 아니라 '요양소'로 적었습니다. 요양병원을 '그 밖의 건축물'로 볼지 확인해야 합니다.",
}
