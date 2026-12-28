import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 진안군 주차장 조례 제14조제2항, 별표 6. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '전북특별자치도 진안군',
  title: '진안군 주차장 조례',
  serialNo: '2022207',
  promulgationNo: '2803',
  effectiveFrom: '2025-03-17',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2022207',
  article: '제14조제2항, 별표 6',
  managementZones: [],
  reviewConditions: [
    {
      uses: ['요양병원'],
      note: "조례 별표는 의료시설에서 빼는 시설을 '요양병원'이 아니라 '요양소'로 적었습니다. 요양병원을 '그 밖의 건축물'로 볼지 확인해야 합니다.",
    },
    MONASTERY_CONDITION,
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
      criteriaText: '시설면적 100㎡당 1대',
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
        '2. 문화 및 집회시설(관람장을 제외한다)ㆍ 판매 및 영업시설ㆍ의료시설(정신병원ㆍ요양소ㆍ격리병원을 제외한다) 운동시설(골프장ㆍ골프연습장 및 옥외수영장을 제외한다)ㆍ업무시설(외국공관 및 오피스텔을 제외한다.)ㆍ공공용시설중 방송국',
      criteriaText: '시설면적 150㎡당 1대',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('200'),
      facilityText:
        '3. 제1종근린생활시설(건축법시행령 별표1 제3조 바목 및 사목을 제외한다)ㆍ제2종근린생활시설ㆍ숙박시설',
      criteriaText: '시설면적 200㎡당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('85', '150', '100'),
      facilityText: '4. 단독주택(다가구주택을 제외한다)',
      criteriaText:
        '가. 시설면적 85㎡ 초과 150㎡ 이하는\n1대\n나. 시설면적 150㎡ 초과의 경우는 1대에\n150㎡를 초과하는 100㎡당 1대를\n더한 대수',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사를 제외한다),업무시설 중 오피스텔',
      criteriaText:
        '「주택건설 기준 등에 관한 규정」 제27조제1항의 규정에 의하여 산정된 주차대수. 이 경우 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따른다',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장ㆍ골프연습장ㆍ옥외수영장ㆍ관람장',
      criteriaText:
        '골프장의 경우에는 1홀당 10대, 골프연습장의 경우에는 1타석당 1대, 옥외수영장의 경우에는 정원 15인당 1대, 관람장의 경우에는 정원 100인당 1대',
    },
    {
      key: '제7호',
      uses: ['공장', '물류창고'],
      formula: perSqm('400'),
      facilityText: '7. 공장, 물류창고',
      criteriaText: '시설면적 400㎡ 당 1대',
    },
    {
      key: '제8호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('350'),
      facilityText: '8. 기타 건축물',
      criteriaText: '시설면적 350㎡당 1대',
    },
    exemption(
      '가. 제1종 근린생활시설중 변전소·양수장·정수장·대피소·공중화장실 기타 이와 유사한 시설\n나. 문화 및 집회시설중 수도원·수녀원·제실 및 사당\n다. 동물 및 식물관련시설(도축장 및 도계장을 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없는 한 건축법시행령 별표 1의 규정에 의한 시설물에 의하되, 다음 각목의 1에 해당하는 시설물을 건축 또는 설치하고자 하는 경우에는 부설주차장을 설치하지 아니할 수 있다.',
    ),
  ],
})
