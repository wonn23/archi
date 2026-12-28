import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  INDUSTRIAL,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  NO_EXEMPTION_CONDITION,
  NURSING_HOSPITAL_CONDITION,
  SEATED,
  detachedHouse,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 보령시 주차장 조례 제14조제3항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '충청남도 보령시',
  title: '보령시 주차장 조례',
  serialNo: '2066813',
  promulgationNo: '2208',
  effectiveFrom: '2025-09-10',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2066813',
  article: '제14조제3항, 별표 2',
  managementZones: ['계획관리지역'],
  reviewConditions: [
    {
      uses: ['단독주택'],
      zones: ['계획관리지역'],
      exceptUses: ['다가구주택'],
      note: '계획관리지역의 단독주택(다가구주택 제외)은 설치하지 않을 수 있습니다(조례 제14조제1항 단서).',
    },
    {
      uses: ['창고시설', '동물 및 식물 관련 시설'],
      zones: ['계획관리지역'],
      note: '계획관리지역의 농림어업용 창고시설과 동물 및 식물 관련 시설은 설치하지 않을 수 있습니다(조례 제14조제1항 단서).',
    },
    {
      addressPrefixes: ['충청남도 보령시 오천면'],
      note: '도서지역은 별표 2의 기준을 2분의 1로 완화합니다(조례 제14조제2항 단서).',
    },
    NO_EXEMPTION_CONDITION,
    NURSING_HOSPITAL_CONDITION,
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
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('150'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원․요양소 및 격리병원은 제외한다), 운동시설(골프장․골프연습장 및 옥외수영장을 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '시설면적 150㎡당 1대',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('200'),
      facilityText:
        '3. 제1종 근린생활시설(건축법 시행령 별표 1 제3호 바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText: '시설면적 200㎡당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구 주택을 제외한다)',
      criteriaText:
        '○시설면적 50㎡초과 150㎡이하 : 1대\n○시설면적 150㎡초과 : 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수\n[1+{(시설면적-150㎡)/100㎡]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사는 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '○「주택건설 기준 등에 관한 규정」 제27조제1항의 규정에 의하여 산정된 주차대수.\n이 경우 오피스텔의 전용면적은 공동주택의 전용면적 산정방법에 따른다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○골 프 장 : 1홀당 10대\n○골프연습장 : 1타석당 1대\n○옥외수영장 : 정원 15인당 1대\n○관 람 장 : 정원 100인당 1대',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '시설면적 350㎡초과당 1대',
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
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '9. 학생용 기숙사',
      criteriaText: '시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제10호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('300'),
      facilityText: '10. 그 밖의 건축물',
      criteriaText: '시설면적 300㎡당 1대',
    },
  ],
})
