import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  NURSING_HOSPITAL_CONDITION,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 고흥군 주차장 조례 제18조제4항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 고흥군',
  title: '고흥군 주차장 조례',
  serialNo: '2157703',
  promulgationNo: '3256',
  effectiveFrom: '2026-08-24',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2157703',
  article: '제18조제4항, 별표 2',
  managementZones: ['계획관리지역'],
  reviewConditions: [
    {
      zones: ['보전관리지역', '생산관리지역'],
      note: '보전·생산관리지역에서는 건축허가 대상과 다가구주택에만 별표 2를 적용합니다(조례 제18조제4항 단서).',
    },
    MONASTERY_CONDITION,
    NURSING_HOSPITAL_CONDITION,
    {
      uses: ['종교시설', '운수시설'],
      note: "조례 별표에 이 용도가 적혀 있지 않습니다. 별표가 옛 용도분류를 쓰고 있을 수 있으므로 '그 밖의 건축물' 기준이 맞는지 확인해야 합니다.",
    },
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('100'),
      facilityText: '1. 위락시설',
      criteriaText: '◦ 시설면적 100㎡당 1대(시설면적/100㎡)',
    },
    {
      key: '제2호',
      uses: [
        '문화 및 집회시설',
        '판매시설',
        '의료시설',
        '운동시설',
        '업무시설',
        '방송통신시설 방송국',
      ],
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('150'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다), 판매 및 영업시설, 의료시설(정신병원ㆍ요양소 및 격리병원을 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장을 제외한다), 업무시설(오피스텔을 제외한다), 공공용시설중 방송국',
      criteriaText:
        '◦ 시설면적 150㎡당 1대(시설면적/150㎡) 다만, 의료시설중 장례식장은 120㎡당 1대(시설면적/120㎡)로 한다.',
    },
    {
      key: '제2호-2',
      uses: ['장례시설'],
      formula: perSqm('120'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다), 판매 및 영업시설, 의료시설(정신병원ㆍ요양소 및 격리병원을 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장을 제외한다), 업무시설(오피스텔을 제외한다), 공공용시설중 방송국',
      criteriaText:
        '◦ 시설면적 150㎡당 1대(시설면적/150㎡) 다만, 의료시설중 장례식장은 120㎡당 1대(시설면적/120㎡)로 한다.',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('200'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표1 제3호 바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText: '◦ 시설면적 200㎡당 1대(시설면적/200㎡)',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택을 제외한다.)',
      criteriaText:
        '◦ 시설면적 50㎡초과 150㎡이하 : 1대\n◦ 시설면적 150㎡초과 : 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수[1＋{(시설면 적－150㎡)/100㎡}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사를 제외한다), 업무시설중 오피스텔',
      criteriaText:
        '◦ 주택건설기준등에관한규정 제27조제1항의규정에 의하여 산정된 주차대수. 이 경우오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따른다. 다만 공동주택의 경우 세대당 전용면적이 60㎡ 이하는 세대당 0.7대, 세대당 전용면적이 60㎡ 초과 85㎡ 이하는 세대당 1대로 하고 세대당 85㎡ 초과는 주택건설기준 등에 관한 규정에 따른다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '◦ 골프장 : 1홀당 10대(홀의 수×10)\n◦ 골프연습장 : 1타석당 1대(타석의 수×1)\n◦ 옥외수영장 : 정원 15인당 1대(정원/15인)\n◦ 관람장 : 정원 100인당 1대(정원/100인)',
    },
    {
      key: '제7호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('300'),
      facilityText: '7. 그 밖의 건축물',
      criteriaText: '◦ 시설면적 300㎡당 1대(시설면적/300㎡)\n◈ 비 고 ◈',
    },
    exemption(
      '가. 제1종 근린생활시설중 변전소ㆍ양수장ㆍ정수장ㆍ대피소ㆍ공중화장실 기타 이와 유사한 시설\n나. 문화 및 집회시설중 수도원ㆍ수녀원ㆍ제실 및 사당\n다. 동물 및 식물관련시설(도축장 및 도계장을 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없는 한 「건축법 시행령」 별표 1의 규정에 의한 시설물에 의하되, 다음 각목의 1에 해당하는 시설물을 건축 또는 설치하고자 하는 경우에는 부설주차장을 설치하지 아니할 수 있다.',
    ),
  ],
})
