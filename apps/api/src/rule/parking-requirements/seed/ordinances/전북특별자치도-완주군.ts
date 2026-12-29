import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  NO_EXEMPTION_CONDITION,
  PUBLIC_NEIGHBORHOOD,
  SEATED,
  detachedHouse,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 완주군 주차장 조례 제13조제2항, 별표 7. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '전북특별자치도 완주군',
  title: '완주군 주차장 조례',
  serialNo: '2114659',
  promulgationNo: '3493',
  effectiveFrom: '2026-03-05',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2114659',
  article: '제13조제2항, 별표 7',
  managementZones: ['계획관리지역'],
  reviewConditions: [
    {
      uses: ['창고시설', '동물 및 식물 관련 시설'],
      note: '축사, 농업용 창고은 부설주차장을 설치하지 않을 수 있습니다(조례 제13조제1항 단서). 해당하는 시설인지 확인해야 합니다.',
    },
    NO_EXEMPTION_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('100'),
      facilityText: '1. 위락시설',
      criteriaText: '․ 시설면적 100㎡당 1대',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('150'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원․요양병원 및 격리병원은 제외한다), 운동시설(골프장․골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '․ 시설면적 150㎡당 1대',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: PUBLIC_NEIGHBORHOOD,
      formula: perSqm('200'),
      facilityText:
        '3. 제1종근린생활시설[「건축법 시행령」별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)은 제외한다], 제2종 근린생활시설, 숙박시설',
      criteriaText: '․ 시설면적 200㎡당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다중주택', '다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다중주택․다가구주택을 제외한다)',
      criteriaText:
        '․ 시설면적 50㎡ 초과 150㎡이하의 경우에는 1대\n․ 시설면적 150㎡ 초과의 경우에는 1대에 150㎡을\n초과하는 100㎡당 1대를 더한 대수',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택 ․ 공동주택(기숙사는 제외한다) ․ 업무시설 중 오피스텔',
      criteriaText:
        '․「주택건설기준 등에 관한 규정」 제27조제1항에 따라 산정된 주차대수(다가구주택․오피스텔의 전용면적은 공동주택 전용면적 산정방법을 따른다)로 하되, 주차 대수가 세대당 1대에 미달되는 경우에는 세대당(호실별로 구분되는 경우에는 호실당) 1대, 세대당(호실별로 구분되는 경우에는 호실당)전용면적이 60제곱미터 이하인 경우 0.9대이상으로 한다.\n다만, 「주택법 시행령」 제3조 규정에 의한 도시형 생활주택 원룸형은 「주택건설기준 등에 관한 규정」제27조의 규정[세대당 주차대수가 0.6대(세대당 전용면적이 30제곱미터 미만인 경우에는 0.5대) 이상]에 따라 산정된 주차대수의 1.5배 이상으로 한다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장 ․ 골프연습장 ․ 옥외수영장 ․ 관람장',
      criteriaText:
        '․ 골프장의 경우에는 1홀당 10대\n․ 골프 연습장의 경우에는 1타석당 1대\n․ 옥외수영장의 경우에는 정원 15명당 1대\n․ 관람장의 경우에는 정원 100명당 1대',
    },
    {
      key: '제7호',
      uses: ['다중주택'],
      formula: detachedHouse('25', '75', '50'),
      facilityText: '7. 다중주택',
      criteriaText:
        '․ 시설면적 25㎡ 초과 75㎡이하의 경우에는 1대\n․ 시설면적 75㎡ 초과의 경우에는 1대에 75㎡을\n초과하는 50㎡당 1대를 더한 대수',
    },
    {
      key: '제8호',
      uses: ['창고시설', '공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('400'),
      facilityText: '8. 창고시설, 공장(아파트형 공장은 제외한다)',
      criteriaText: '․ 시설면적 400㎡당 1대',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '9. 학생용 기숙사',
      criteriaText: '․ 시설면적 400㎡당 1대',
    },
    {
      key: '제10호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('350'),
      facilityText: '10. 그밖의 건축물',
      criteriaText: '․ 시설면적 350㎡당 1대',
    },
  ],
})
