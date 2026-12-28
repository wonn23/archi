/** 화면의 용도 이름을 건축법 시행령 별표 1의 용도 단위로 바꾼다. 같은 이름도 바닥면적에 따라 호가 달라진다. */
export interface UseNameOption {
  /** use-parts의 코드. 호 전체면 호 번호 */
  codes: string[]
  /** 이 면적(㎡) 미만일 때 */
  below?: number
  /** 이 면적(㎡) 이상일 때 */
  from?: number
}

const split = (
  area: number,
  below: string[],
  from: string[],
): UseNameOption[] => [
  {codes: below, below: area},
  {codes: from, from: area},
]

const same = (
  names: string[],
  options: UseNameOption[],
): Record<string, UseNameOption[]> =>
  Object.fromEntries(names.map((name) => [name, options]))

const RETAIL: UseNameOption[] = [
  {codes: ['3.가'], below: 1000},
  {codes: ['7.다-상점'], from: 1000, below: 3000},
  {codes: ['7.나', '7.다-상점'], from: 3000},
]

export const USE_NAMES: Record<string, UseNameOption[]> = {
  // 분류와 세부 용도의 이름이 같다. 다가구주택·다중주택은 따로 고를 수 있어 가목으로 본다.
  단독주택: [{codes: ['1.가']}],
  다중주택: [{codes: ['1.나']}],
  다가구주택: [{codes: ['1.다']}],
  공관: [{codes: ['1.라']}],
  공동주택: [{codes: ['2']}],
  아파트: [{codes: ['2.가']}],
  연립주택: [{codes: ['2.나']}],
  다세대주택: [{codes: ['2.다']}],
  기숙사: [{codes: ['2.라']}],

  '제1종 근린생활시설': [{codes: ['3']}],
  ...same(['슈퍼마켓', '일용품소매점'], RETAIL),
  ...same(['휴게음식점', '제과점'], split(300, ['3.나'], ['4.아'])),
  ...same(['이용원', '미용원', '목욕장', '세탁소'], [{codes: ['3.다']}]),
  ...same(['의원', '치과의원', '한의원', '조산원'], [{codes: ['3.라']}]),
  ...same(['탁구장', '체육도장'], split(500, ['3.마'], ['13.가-그밖'])),
  ...same(
    ['지역자치센터', '파출소', '지구대', '소방서', '우체국', '보건소'],
    split(1000, ['3.바'], ['14.가']),
  ),
  방송국: split(1000, ['3.바'], ['24']),
  공공도서관: split(1000, ['3.바'], ['10.바']),
  마을회관: [{codes: ['3.사-회관']}],
  공중화장실: [{codes: ['3.사-화장실']}],
  지역아동센터: [{codes: ['3.사-아동']}],
  변전소: [{codes: ['3.아']}],

  '제2종 근린생활시설': [{codes: ['4']}],
  공연장: split(500, ['4.가'], ['5.가']),
  종교집회장: split(500, ['4.나'], ['6.가']),
  // 1천㎡ 이상이면 어느 호인지 별표 1에 적혀 있지 않다.
  자동차영업소: [{codes: ['4.다'], below: 1000}],
  서점: split(1000, ['3.가'], ['4.라']),
  총포판매소: [{codes: ['4.마']}],
  ...same(['사진관', '표구점'], [{codes: ['4.바']}]),
  일반음식점: [{codes: ['4.자']}],
  기원: [{codes: ['4.타-기원']}],
  독서실: [{codes: ['4.타-독서실']}],
  장의사: [{codes: ['4.차']}],
  동물병원: split(300, ['3.카'], ['4.차']),
  학원: split(500, ['4.카'], ['10.라']),
  당구장: split(500, ['4.파'], ['13.가-그밖']),
  골프연습장: split(500, ['4.파'], ['13.가']),
  제조업소: split(500, ['4.너-그밖'], ['17']),
  수리점: split(500, ['4.너'], ['17']),
  단란주점: split(150, ['4.더'], ['16']),
  안마시술소: [{codes: ['4.러-안마']}],
  노래연습장: [{codes: ['4.러-노래']}],
  다중생활시설: split(500, ['4.거'], ['15.다']),
  사무소: [
    {codes: ['3.자'], below: 30},
    {codes: ['4.하'], from: 30, below: 500},
    {codes: ['14.나-금융'], from: 500},
  ],

  '문화 및 집회시설': [{codes: ['5']}],
  종교시설: [{codes: ['6']}],
  판매시설: [{codes: ['7']}],
  농수산물도매시장: [{codes: ['7.가']}],
  소매시장: [{codes: ['7.나']}],
  상점: [{codes: ['7.다']}],
  운수시설: [{codes: ['8']}],
  의료시설: [{codes: ['9']}],
  병원: [{codes: ['9.가-병원']}],
  ...same(['요양병원', '정신병원'], [{codes: ['9.가-요양']}]),
  교육연구시설: [{codes: ['10']}],
  노유자시설: [{codes: ['11']}],
  수련시설: [{codes: ['12']}],
  운동시설: [{codes: ['13']}],
  업무시설: [{codes: ['14']}],
  공공업무시설: [{codes: ['14.가']}],
  오피스텔: [{codes: ['14.나-오피스텔']}],
  숙박시설: [{codes: ['15']}],
  위락시설: [{codes: ['16']}],
  공장: [{codes: ['17']}],
  창고시설: [{codes: ['18']}],
  '위험물 저장 및 처리 시설': [{codes: ['19']}],
  '자동차 관련 시설': [{codes: ['20']}],
  '동물 및 식물 관련 시설': [{codes: ['21']}],
  '자원순환 관련 시설': [{codes: ['22']}],
  교정시설: [{codes: ['23']}],
  '국방·군사시설': [{codes: ['23의2']}],
  방송통신시설: [{codes: ['24']}],
  발전시설: [{codes: ['25']}],
  '묘지 관련 시설': [{codes: ['26']}],
  '관광 휴게시설': [{codes: ['27']}],
  장례시설: [{codes: ['28']}],
  '야영장 시설': [{codes: ['29']}],
}

const compact = (name: string): string => name.replace(/[\sㆍ·・]/g, '')

const BY_COMPACT_NAME = new Map(
  Object.entries(USE_NAMES).map(([name, options]) => [compact(name), options]),
)

/** 모르는 이름이면 null */
export const findUseName = (name: string): UseNameOption[] | null =>
  BY_COMPACT_NAME.get(compact(name)) ?? null
