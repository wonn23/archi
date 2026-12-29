import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  MULTI_HOUSEHOLD,
  NO_EXEMPTION_CONDITION,
  SEATED,
  detachedHouse,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 계룡시 주차장 설치 조례 제12조제1항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '충청남도 계룡시',
  title: '계룡시 주차장 설치 조례',
  serialNo: '2091087',
  promulgationNo: '1117',
  effectiveFrom: '2025-12-10',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2091087',
  article: '제12조제1항, 별표 2',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [NO_EXEMPTION_CONDITION],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('80'),
      facilityText: '1. 위락시설',
      criteriaText: '시설면적 80㎡당 1대',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원·요양병원 및 격리병원은 제외한다), 운동시설(골프장․골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔을 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '시설면적 100㎡당 1대',
    },
    {
      key: '제3호',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('135'),
      facilityText:
        '3. 제1종 근린생활시설(건축법시행령 별표 1 제3호 바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText: '시설면적 135㎡당 1대\n* 단, 숙박시설은 100㎡당 1대',
    },
    {
      key: '제3호-2',
      uses: ['숙박시설'],
      formula: perSqm('100'),
      facilityText:
        '3. 제1종 근린생활시설(건축법시행령 별표 1 제3호 바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText: '시설면적 135㎡당 1대\n* 단, 숙박시설은 100㎡당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '120', '100'),
      facilityText: '4. 단독주택(다가구주택은 제외 한다)',
      criteriaText:
        '시설면적 50㎡초과 120㎡이하는 1대,\n시설면적 120㎡초과 : 1대에 120㎡를 초과하는 100㎡당 1대를 더한 대수',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사를 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '❍「주택건설기준 등에 관한 규정」제27조\n제1항의 규정에 의하여 산정된 주차 대수,\n이 경우 오피스텔의 전용면적은 공동주택의\n전용면적 산정방법을 따른다.\n다만, 주차대수가 세대(호실)당 1대에 미달되는\n경우에는 세대(호실)당 1대 이상\n❍「주택법 시행령」제10조제1항제1호에 따른\n원룸형 주택은 전용면적 30㎡당 1대 이상\n(준주거지역, 상업지역은 60㎡당 1대 이상)',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장․골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '골프장의 경우에는 1홀당 10대,\n골프연습장의 경우에는 1타석당 1대,\n옥외수영장의 경우에는 정원 15인당 1대,\n관람장의 경우에는 정원 100인당 2대',
    },
    {
      key: '제7호',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '7. 공장(아파트형 제외)',
      criteriaText: '시설면적 350㎡당 1대',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '8. 창고시설',
      criteriaText: '시설면적 400㎡당 1대',
    },
    {
      key: '제9호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '9. 그 밖의 건축물',
      criteriaText: '시설면적 200㎡당 1대',
    },
  ],
})
