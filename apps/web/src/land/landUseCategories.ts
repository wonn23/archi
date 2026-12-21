/**
 * 용도 선택 목록. 1단계는 건축법 시행령 별표 1의 용도 분류(ARCHI STAGE 03 참조 목록)이고,
 * 2단계는 세부 시설이다. 이름은 모두 토지이용규제 행위(LUN_NM)와 정확히 같다(2026-12-22 공공데이터포털 조회로 확인).
 * 행위제한정보 조회가 정확히 같은 이름만 받으므로 이름을 고칠 때는 조회 결과를 다시 확인한다.
 */
export interface LandUseCategory {
  name: string
  /** 세부 시설. 없으면 이 분류 자체를 고른다. */
  children?: string[]
}

export const LAND_USE_CATEGORIES: LandUseCategory[] = [
  {name: '단독주택', children: ['단독주택', '다가구주택', '다중주택']},
  {name: '공동주택', children: ['아파트', '연립주택', '다세대주택', '기숙사']},
  {
    name: '제1종 근린생활시설',
    children: [
      '슈퍼마켓',
      '일용품소매점',
      '휴게음식점',
      '제과점',
      '이용원',
      '미용원',
      '목욕장',
      '세탁소',
      '의원',
      '치과의원',
      '한의원',
      '조산원',
      '탁구장',
      '체육도장',
      '지역자치센터',
      '파출소',
      '지구대',
      '소방서',
      '우체국',
      '방송국',
      '보건소',
      '공공도서관',
      '마을회관',
      '변전소',
      '공중화장실',
      '지역아동센터',
    ],
  },
  {
    name: '제2종 근린생활시설',
    children: [
      '공연장',
      '종교집회장',
      '자동차영업소',
      '서점',
      '총포판매소',
      '사진관',
      '표구점',
      '휴게음식점',
      '제과점',
      '일반음식점',
      '기원',
      '장의사',
      '동물병원',
      '학원',
      '독서실',
      '당구장',
      '골프연습장',
      '제조업소',
      '수리점',
      '세탁소',
      '단란주점',
      '안마시술소',
      '노래연습장',
      '다중생활시설',
      '사무소',
    ],
  },
  {name: '문화 및 집회시설'},
  {name: '종교시설'},
  {name: '판매시설', children: ['농수산물도매시장', '소매시장', '상점']},
  {name: '운수시설'},
  {name: '의료시설', children: ['병원', '요양병원', '정신병원']},
  {name: '교육연구시설'},
  {name: '노유자시설'},
  {name: '수련시설'},
  {name: '운동시설'},
  {name: '업무시설', children: ['공공업무시설', '오피스텔']},
  {name: '숙박시설'},
  {name: '위락시설'},
  {name: '공장'},
  {name: '창고시설'},
  {name: '위험물 저장 및 처리 시설'},
  {name: '자동차 관련 시설'},
  {name: '동물 및 식물 관련 시설'},
  {name: '자원순환 관련 시설'},
  {name: '교정시설'},
  {name: '국방·군사시설'},
  {name: '방송통신시설'},
  {name: '발전시설'},
  {name: '묘지 관련 시설'},
  {name: '관광 휴게시설'},
  {name: '장례시설'},
  {name: '야영장 시설'},
]

export interface LandUseOption {
  value: string
  label: string
  children?: LandUseOption[]
}

export const LAND_USE_OPTIONS: LandUseOption[] = LAND_USE_CATEGORIES.map(
  ({name, children}) => ({
    value: name,
    label: name,
    children: children?.map((child) => ({value: child, label: child})),
  }),
)

/** 용도 이름이 놓인 위치. 같은 이름이 여러 분류에 있으면(휴게음식점 등) 먼저 나오는 분류를 돌려준다. 없으면 null. */
export const findLandUsePath = (name: string): string[] | null => {
  for (const category of LAND_USE_CATEGORIES) {
    if (category.name === name) return [name]
    if (category.children?.includes(name)) return [category.name, name]
  }
  return null
}
