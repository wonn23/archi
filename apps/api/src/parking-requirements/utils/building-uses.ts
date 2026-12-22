/**
 * 입력 용도를 건축법 시행령 별표 1(전국 공통)의 분류로 바꾼다.
 * 같은 이름도 바닥면적에 따라 분류가 달라지므로(예: 사무소 500㎡) 면적을 함께 본다.
 * 2026-12-23 법제처 원문(2026.11.12. 시행본)과 대조했다.
 */
import Decimal from 'decimal.js'

/** 구체적인 이름에서 넓은 분류 순서 */
export type UsePath = string[]

interface UseOption {
  path: UsePath
  /** 이 면적(㎡) 미만일 때 */
  below?: number
  /** 이 면적(㎡) 이상일 때 */
  from?: number
}

const FIRST = '제1종 근린생활시설'
const SECOND = '제2종 근린생활시설'
/** 별표 1 제3호바목: 1천㎡ 미만인 공공업무 수행 시설 */
export const PUBLIC_SERVICE = '제1종 근린생활시설 바목'
/** 제1종 근린생활시설의 방송국과 구분한다 */
export const BROADCASTING_STATION = '방송통신시설 방송국'

const USES = new Map<string, UseOption[]>()

const add = (names: string[], ...options: UseOption[]): void => {
  for (const name of names) {
    USES.set(
      name,
      options.map((option) => ({
        ...option,
        path: option.path[0] === name ? option.path : [name, ...option.path],
      })),
    )
  }
}

// 분류 자체를 고른 경우
add(
  [
    FIRST,
    SECOND,
    '단독주택',
    '공동주택',
    '문화 및 집회시설',
    '종교시설',
    '판매시설',
    '운수시설',
    '의료시설',
    '교육연구시설',
    '노유자시설',
    '수련시설',
    '운동시설',
    '업무시설',
    '숙박시설',
    '위락시설',
    '공장',
    '창고시설',
    '위험물 저장 및 처리 시설',
    '자동차 관련 시설',
    '동물 및 식물 관련 시설',
    '자원순환 관련 시설',
    '교정시설',
    '국방·군사시설',
    '방송통신시설',
    '발전시설',
    '묘지 관련 시설',
    '관광 휴게시설',
    '장례시설',
    '야영장 시설',
  ],
  {path: []},
)

add(['다가구주택', '다중주택', '공관'], {path: ['단독주택']})
add(['아파트', '연립주택', '다세대주택', '기숙사'], {path: ['공동주택']})
add(['학생용 기숙사', '임대형기숙사'], {path: ['기숙사', '공동주택']})
add(['도시형생활주택'], {path: ['공동주택']})
add(['노인복지주택'], {path: ['노유자시설']})
add(['하수처리시설'], {path: ['자원순환 관련 시설']})
add(['물류창고'], {path: ['창고시설']})

add(
  [
    '이용원',
    '미용원',
    '목욕장',
    '세탁소',
    '의원',
    '치과의원',
    '한의원',
    '조산원',
  ],
  {path: [FIRST]},
)
add(
  [
    '마을회관',
    '마을공동작업소',
    '마을공동구판장',
    '공중화장실',
    '대피소',
    '지역아동센터',
  ],
  {
    path: [FIRST],
  },
)
add(['변전소', '정수장', '양수장'], {path: [FIRST]})
add(
  ['슈퍼마켓', '일용품소매점'],
  {path: [FIRST], below: 1000},
  {path: ['판매시설'], from: 1000},
)
add(
  ['휴게음식점', '제과점', '동물병원'],
  {path: [FIRST], below: 300},
  {path: [SECOND], from: 300},
)
add(
  ['탁구장', '체육도장'],
  {path: [FIRST], below: 500},
  {path: ['운동시설'], from: 500},
)
add(
  ['지역자치센터', '파출소', '지구대', '소방서', '우체국', '보건소'],
  {path: [PUBLIC_SERVICE, FIRST], below: 1000},
  {path: ['공공업무시설', '업무시설'], from: 1000},
)
add(
  ['공공도서관'],
  {path: [PUBLIC_SERVICE, FIRST], below: 1000},
  {path: ['교육연구시설'], from: 1000},
)
add(
  ['방송국'],
  {path: [PUBLIC_SERVICE, FIRST], below: 1000},
  {path: [BROADCASTING_STATION, '방송통신시설'], from: 1000},
)

add(
  [
    '서점',
    '총포판매소',
    '사진관',
    '표구점',
    '일반음식점',
    '기원',
    '장의사',
    '독서실',
    '안마시술소',
    '노래연습장',
  ],
  {path: [SECOND]},
)
// 1천㎡ 이상이면 어느 분류인지 별표 1에 적혀 있지 않아 분류하지 않는다.
add(['자동차영업소'], {path: [SECOND], below: 1000})
add(
  ['공연장'],
  {path: [SECOND], below: 500},
  {path: ['문화 및 집회시설'], from: 500},
)
add(
  ['소극장'],
  {path: ['공연장', SECOND], below: 500},
  {path: ['공연장', '문화 및 집회시설'], from: 500},
)
add(
  ['종교집회장'],
  {path: [SECOND], below: 500},
  {path: ['종교시설'], from: 500},
)
add(
  ['수도원', '수녀원', '제실', '사당'],
  {path: ['종교집회장', SECOND], below: 500},
  {path: ['종교집회장', '종교시설'], from: 500},
)
add(['학원'], {path: [SECOND], below: 500}, {path: ['교육연구시설'], from: 500})
add(
  ['당구장', '골프연습장'],
  {path: [SECOND], below: 500},
  {path: ['운동시설'], from: 500},
)
add(
  ['제조업소', '수리점'],
  {path: [SECOND], below: 500},
  {path: ['공장'], from: 500},
)
add(['단란주점'], {path: [SECOND], below: 150}, {path: ['위락시설'], from: 150})
add(
  ['다중생활시설'],
  {path: [SECOND], below: 500},
  {path: ['숙박시설'], from: 500},
)
add(
  ['사무소'],
  {path: [FIRST], below: 30},
  {path: [SECOND], from: 30, below: 500},
  {path: ['일반업무시설', '업무시설'], from: 500},
)

add(
  ['금융업소'],
  {path: [FIRST], below: 30},
  {path: [SECOND], from: 30, below: 500},
  {path: ['일반업무시설', '업무시설'], from: 500},
)

add(['관람장', '집회장', '전시장', '동식물원'], {path: ['문화 및 집회시설']})
add(['예식장', '마권장외발매소'], {path: ['집회장', '문화 및 집회시설']})
add(['농수산물도매시장', '소매시장', '상점'], {path: ['판매시설']})
add(['백화점', '쇼핑센터'], {path: ['소매시장', '판매시설']})
add(['유흥주점'], {path: ['위락시설']})
add(['병원', '요양병원', '정신병원', '격리병원'], {path: ['의료시설']})
add(['골프장', '옥외수영장'], {path: ['운동시설']})
add(['공공업무시설', '일반업무시설', '외국공관', '오피스텔'], {
  path: ['업무시설'],
})
add(['생활숙박시설', '일반숙박시설', '관광숙박시설'], {path: ['숙박시설']})
add(['지식산업센터'], {path: ['공장']})
add(['도축장', '도계장'], {path: ['동물 및 식물 관련 시설']})
add([BROADCASTING_STATION, '데이터센터'], {path: ['방송통신시설']})
add(['장례식장'], {path: ['장례시설']})

const compact = (name: string): string => name.replace(/[\sㆍ·・]/g, '')
const BY_COMPACT_NAME = new Map(
  [...USES.keys()].map((name) => [compact(name), name]),
)

/** 용도의 분류. 모르는 이름이거나 그 면적의 분류가 별표 1에 없으면 null이다. */
export const classifyUse = (use: string, areaSqm: string): UsePath | null => {
  const name = BY_COMPACT_NAME.get(compact(use))
  const area = new Decimal(areaSqm)
  const option = USES.get(name ?? '')?.find(
    ({below, from}) =>
      (below === undefined || area.lt(below)) &&
      (from === undefined || area.gte(from)),
  )
  return option?.path ?? null
}

/**
 * 별표 1이 작은 면적을 근린생활시설로 나누는 업무·판매시설.
 * 이름과 면적만으로는 어느 쪽인지 정할 수 없다(별표 1 제3호·제4호, 제7호다목, 제14호가목·나목).
 */
const NEIGHBORHOOD_BELOW_SQM = new Map([
  ['공공업무시설', 1000],
  ['일반업무시설', 500],
  ['상점', 1000],
])

/** 고른 용도가 이 면적에서는 근린생활시설일 수 있으면 그 사유. 아니면 null */
export const neighborhoodReason = (
  [use]: UsePath,
  areaSqm: string,
): string | null => {
  const below = NEIGHBORHOOD_BELOW_SQM.get(use ?? '')
  return below !== undefined && new Decimal(areaSqm).lt(below)
    ? `${below}㎡ 미만인 ${use}은 건축법 시행령 별표 1에서 근린생활시설로 분류될 수 있습니다. 분류에 따라 설치기준이 달라지므로 확인해야 합니다.`
    : null
}

/** 이 분류에 속한 더 구체적인 용도 */
export const narrowerUses = (use: string): UsePath[] =>
  [...USES.values()]
    .flat()
    .map(({path}) => path)
    .filter((path) => path.indexOf(use) > 0)

/** 규칙 데이터의 용도 이름이 분류에 있는지 시드 테스트에서 확인한다. */
export const isKnownUse = (use: string): boolean =>
  [...USES.values()].flat().some(({path}) => path.includes(use))
