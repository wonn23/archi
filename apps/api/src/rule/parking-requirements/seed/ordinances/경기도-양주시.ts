import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  INDUSTRIAL,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  NO_EXEMPTION_CONDITION,
  NURSING_HOSPITAL_CONDITION,
  SEATED,
  detachedHouse,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 양주시 주차장 조례 제16조제2항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 양주시',
  title: '양주시 주차장 조례',
  serialNo: '2108757',
  promulgationNo: '1498',
  effectiveFrom: '2026-02-02',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2108757',
  article: '제16조제2항, 별표 2',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [NO_EXEMPTION_CONDITION, NURSING_HOSPITAL_CONDITION],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('70'),
      facilityText: '1. 위락시설',
      criteriaText: '○ 시설면적 70㎡당 1대(시설면적/70㎡)',
    },
    {
      key: '제2호',
      uses: [
        '문화 및 집회시설',
        '종교시설',
        '판매시설',
        '운수시설',
        '운동시설',
        '업무시설',
        '방송통신시설 방송국',
        '의료시설',
      ],
      excludedUses: [...GENERAL_EXCLUDED, '장례시설'],
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원․요양시설 및 격리병원을 제외한다), 운동시설(골프장․골프연습장 및 옥외수영장을 제외한다), 업무시설(외국공관 및 오피스텔을 제외한다), 방송통신시설중 방송국',
      criteriaText:
        '○ 시설면적 100㎡당 1대(시설면적/100㎡)\n(다만, 장례예식장은 80㎡당 1대)',
    },
    {
      key: '제2호-2',
      uses: ['장례시설'],
      formula: perSqm('80'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원․요양시설 및 격리병원을 제외한다), 운동시설(골프장․골프연습장 및 옥외수영장을 제외한다), 업무시설(외국공관 및 오피스텔을 제외한다), 방송통신시설중 방송국',
      criteriaText:
        '○ 시설면적 100㎡당 1대(시설면적/100㎡)\n(다만, 장례예식장은 80㎡당 1대)',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('135'),
      facilityText:
        '3. 제1종 근린생활시설(건축법 시행령 별표 1 제3호 바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText: '○ 시설면적 135㎡당 1대(시설면적/135㎡)',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택 (다가구주택을 제외한다)',
      criteriaText:
        '○ 시설면적 50㎡초과 150㎡이하: 1대\n○ 시설면적 150㎡초과: 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수\n〔1+{(시설면적-150㎡)/100㎡}〕',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사를 제외 한다), 업무시설중 오피스텔',
      criteriaText:
        '○ 「주택건설기준 등에 관한 규정」 제27조제1항에 따라 산정된 주차대수. 단, 각 세대 또는 호실마다 1대 이상\n(다가구주택 및 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따른다.)\n○ 도시형생활주택은 「주택건설기준 등에 관한규정」 제27조제1항에서 정하는 바에 따라 산정된 주차대수',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장: 1홀당 15대(홀의수×15)\n○ 골프연습장: 1타석당 1.5대(타석의수×1.5)\n○ 옥외수영장: 정원10인당 1대(정원/10인)\n○ 관람장: 정원70인당 1대(정원/70인)',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('351'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '○ 시설면적 351㎡당 1대(시설면적/351㎡)',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '8. 창고시설',
      criteriaText: '○ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '9. 학생용 기숙사',
      criteriaText: '○ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제10호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '10. 그 밖의 시설',
      criteriaText: '○ 시설면적 200㎡당 1대(시설면적/200㎡)',
    },
  ],
})
