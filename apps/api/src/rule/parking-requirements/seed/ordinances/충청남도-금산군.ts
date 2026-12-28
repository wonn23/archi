import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  NURSING_HOSPITAL_CONDITION,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 금산군 주차장 설치 및 사용료 징수 조례 제12조, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '충청남도 금산군',
  title: '금산군 주차장 설치 및 사용료 징수 조례',
  serialNo: '2047591',
  promulgationNo: '2584',
  effectiveFrom: '2025-06-30',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2047591',
  article: '제12조, 별표 2',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      zones: ALL_MANAGEMENT_ZONES,
      note: '조례가 정한 관리지역은 도로의 점용허가·연결허가를 받아야 하는 부지입니다(조례 제13조). 해당하는 부지인지 확인해야 합니다.',
    },
    MONASTERY_CONDITION,
    NURSING_HOSPITAL_CONDITION,
    {
      uses: ['종교시설', '운수시설', '장례시설'],
      note: "조례 별표에 이 용도가 적혀 있지 않습니다. 별표가 옛 용도분류를 쓰고 있을 수 있으므로 '그 밖의 건축물' 기준이 맞는지 확인해야 합니다.",
    },
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('100'),
      facilityText: '1. 위락시설',
      criteriaText: '○ 시설면적 100㎡당 1대\n(시설면적/100㎡)',
    },
    {
      key: '제2호',
      uses: [
        '문화 및 집회시설',
        '의료시설',
        '운동시설',
        '업무시설',
        '판매시설',
        '방송통신시설 방송국',
      ],
      excludedUses: [...SEATED, '정신병원', '요양병원', '격리병원', '오피스텔'],
      formula: perSqm('150'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다), 판매 및 영업시설, 의료시설(정신병원․요양소 및 격리병원을 제외한다), 운동시설(골프장․골프 연습장 및 옥외 수영장을 제외한다), 업무시설(오피스텔을 제외한다), 공공용시설중 방송국',
      criteriaText: '○ 시설면적 150㎡당 1대\n(시설면적/150㎡)',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('200'),
      facilityText:
        '3. 제1종 근린생활시설(건축법시행령 별표1 제3호바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText: '○ 시설면적 200㎡당 1대\n(시설면적/200㎡)',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택은 제외한다.)',
      criteriaText:
        '○ 시설면적 50㎡초과 150㎡이하 : 1대\n○ 시설면적 150㎡초과 : 1대에 150㎡를\n초과하는 100㎡당 1대를 더한 대수\n[1＋{시설면적-150㎡/100㎡}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사를 제외한다), 업무시설중 오피스텔',
      criteriaText:
        '○ 세대당 전용면적을 기준으로\n60㎡이하 : 세대당 0.7대,\n60㎡초과 85이하 : 세대당 1대,\n85㎡초과 : 85㎡당 1대',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장․골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장 : 1홀당 10대(홀의수×10)\n○ 골프연습장 : 1타석당 1대\n(타석의 수 × 1)\n○ 옥외수영장 : 정원15인당 1대\n(정원/15인)\n○ 관람장 : 정원100인당 1대\n(정원/100인)',
    },
    {
      key: '제7호',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '7. 그 밖의 건축물',
      criteriaText:
        '○ 시설면적 300㎡당 1대\n(시설면적/300㎡)\n※ 공장은 시설면적 350㎡당 1대\n“비 고”',
    },
    {
      key: '제7호-2',
      uses: ['그 밖의 건축물'],
      formula: perSqm('300'),
      facilityText: '7. 그 밖의 건축물',
      criteriaText:
        '○ 시설면적 300㎡당 1대\n(시설면적/300㎡)\n※ 공장은 시설면적 350㎡당 1대\n“비 고”',
    },
    exemption(
      '가. 제1종 근린생활시설중 변전소․양수장․정수장․대피소․공중화장실 기타 이와 유 사한 시설\n나. 문화 및 집회시설중 수도원․수녀원․제실 및 사당\n다. 동물 및 식물관련시설(도축장 및 도계장을 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없는 한 건축법시행령 별표1의 규정에 의한 시설물에 의하되, 다음 각목의 1에 해당하는 시설물을 건축 또는 설치하고자 하는 경우에는 부설주차장을 설치하지 아니할 수 있다.',
    ),
  ],
})
