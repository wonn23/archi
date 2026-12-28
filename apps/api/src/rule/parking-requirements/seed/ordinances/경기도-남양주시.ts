import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  NO_EXEMPTION_CONDITION,
  SEATED,
  detachedHouse,
  perSqm,
  perSqmFrom,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 남양주시 주차장 조례 제20조제1항, 별표 7. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 남양주시',
  title: '남양주시 주차장 조례',
  serialNo: '2179447',
  promulgationNo: '2550',
  effectiveFrom: '2026-10-22',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2179447',
  article: '제20조제1항, 별표 7',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [NO_EXEMPTION_CONDITION],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('67'),
      facilityText: '1. 위락시설',
      criteriaText: '시설면적 67제곱미터당 1대',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원·요양병원 및 격리병원은 제외한다), 운동시설(골프장·골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '시설면적 100제곱미터당 1대',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('120'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText: '시설면적 120제곱미터당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '134', '87'),
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '○ 시설면적 50제곱미터 초과 134제곱미터 이하의 경우 : 1대\n○ 시설면적 134제곱미터 초과의 경우 : 1대에 134제곱미터를 초과하는 87제곱미터당 1대를 더한 대수',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사를 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '「주택건설기준 등에 관한 규정」 제27조제1항에 따라 산정된 주차대수. 이 경우, 다가구주택 및 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따른다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장 : 1홀당 15대\n○ 골프연습장 : 1타석당 1.5대\n○ 옥외수영장 : 정원 10명당 1대\n○ 관람장 : 정원 67명당 1대',
    },
    {
      key: '제7호',
      uses: ['수련시설', '발전시설'],
      formula: perSqm('200'),
      facilityText: '7. 수련시설, 발전시설',
      criteriaText: '○ 시설면적 200제곱미터당 1대',
    },
    {
      key: '제8호',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqmFrom('360', '10000', '400'),
      facilityText: '8. 공장(지식산업센터는 제외한다)',
      criteriaText:
        '○ 시설면적 1만제곱미터 미만의 경우 :\n시설면적 360제곱미터당 1대\n○ 시설면적 1만제곱미터 이상의 경우 :\n시설면적 400제곱미터당 1대',
    },
    {
      key: '제9호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '9. 창고시설',
      criteriaText: '○ 시설면적 400제곱미터당 1대',
    },
    {
      key: '제10호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '10. 학생용 기숙사',
      criteriaText: '○ 시설면적 400제곱미터당 1대',
    },
    {
      key: '제11호',
      uses: ['데이터센터'],
      formula: perSqm('400'),
      facilityText: '11. 방송통신시설 중 데이터센터',
      criteriaText: '○ 시설면적 400제곱미터당 1대',
    },
    {
      key: '제12호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '12. 그 밖의 건축물',
      criteriaText:
        '○ 시설면적 200제곱미터당 1대(기존 학교는 증축시 2분의 1의 범위에서 완화할 수 있다)',
    },
  ],
})
