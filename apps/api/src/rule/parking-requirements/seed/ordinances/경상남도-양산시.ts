import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  MULTI_HOUSEHOLD,
  NO_EXEMPTION_CONDITION,
  NURSING_HOSPITAL_CONDITION,
  SEATED,
  detachedHouse,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 양산시 주차장 설치 및 관리조례 제15조제1항, 별표 6. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경상남도 양산시',
  title: '양산시 주차장 설치 및 관리조례',
  serialNo: '2165441',
  promulgationNo: '2336',
  effectiveFrom: '2026-08-27',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2165441',
  article: '제15조제1항, 별표 6',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: [
        '문화 및 집회시설',
        '판매시설',
        '운수시설',
        '의료시설',
        '운동시설',
        '업무시설',
        '방송통신시설 방송국',
      ],
      note: '지구단위계획구역이면 시설면적 100㎡당 1대입니다(별표 6 제2호 단서).',
    },
    {
      uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
      note: '지구단위계획구역이면 시설면적 150㎡당 1대입니다(별표 6 제3호 단서).',
    },
    NO_EXEMPTION_CONDITION,
    NURSING_HOSPITAL_CONDITION,
    {
      uses: ['종교시설', '장례시설'],
      note: "조례 별표에 이 용도가 적혀 있지 않습니다. 별표가 옛 용도분류를 쓰고 있을 수 있으므로 '그 밖의 건축물' 기준이 맞는지 확인해야 합니다.",
    },
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설', '숙박시설'],
      formula: perSqm('100'),
      facilityText: '1. 위락시설, 숙박시설',
      criteriaText: '시설면적 100㎡당 1대',
    },
    {
      key: '제2호',
      uses: [
        '문화 및 집회시설',
        '판매시설',
        '운수시설',
        '의료시설',
        '운동시설',
        '업무시설',
        '방송통신시설 방송국',
      ],
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('150'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다), 판매시설, 운수시설, 의료시설(정신병원·요양소 및 격리병원을 제외한다), 운동시설(골프장·골프연습장 및 옥외수영장을 제외한다), 업무시설(오피스텔을 제외한다), 방송통신시설 중 방송국',
      criteriaText:
        '시설면적 150㎡당 1대. 단, 지구단위\n계획구역은 시설면적 100㎡당 1대',
    },
    {
      key: '제3호',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('200'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」별표1 제3호 바목 및 사목을 제외한다), 제2종 근린생활시설',
      criteriaText:
        '시설면적 200㎡당 1대. 단, 지구단위\n계획구역은 시설면적 150㎡당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택 (다가구주택을 제외한다)',
      criteriaText:
        '시설면적 50㎡초과 150㎡이하인 경우 1대,\n시설면적 150㎡초과의 경우에는 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수 [1+{(시설면적-150㎡)/100㎡}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사를 제외 한다), 업무시설 중 오피스텔',
      criteriaText:
        '· 공동주택은 「주택건설기준 등에 관한 규정」제27조제1항에 따라 산정된 주차대수\n· 다가구주택 및「주택법시행령」제3조제1항제2호에 따른 원룸형 주택은 가구·세대당 0.8대\n(단, 원룸형 주택은 세대당 전용면적이 30㎡ 미만인 경우 0.7대) 이상\n· 업무시설 중 오피스텔은 호당 1대 이상\n· 이 경우 전용면적은 공동주택의 전용면적 산정방법을 따른다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '골프장의 경우에는 1홀당 10대,\n골프연습장의 경우에는 1타석당 1대,\n옥외 수영장의 경우에는 정원 15인당 1대,\n관람장의 경우에는 정원 100인당 1대',
    },
    {
      key: '제7호',
      uses: ['수련시설', '공장', '발전시설', '창고시설'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText:
        '7. 수련시설, 공장(아파트형은 제외한 다), 발전시설, 창고시설',
      criteriaText: '시설면적 350㎡당 1대',
    },
    {
      key: '제8호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '8. 그 밖의 건축물',
      criteriaText: '시설면적 200㎡당 1대',
    },
  ],
})
