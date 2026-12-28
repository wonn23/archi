import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  INDUSTRIAL,
  MONASTERY_CONDITION,
  NEIGHBORHOOD_AND_LODGING,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 화순군 주차장 조례 제18조제1항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 화순군',
  title: '화순군 주차장 조례',
  serialNo: '2095555',
  promulgationNo: '3220',
  effectiveFrom: '2025-12-22',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2095555',
  article: '제18조제1항, 별표 2',
  managementZones: ['계획관리지역'],
  reviewConditions: [
    {
      note: '조례 제17조제3항은 주차대수의 단수가 1대 미만이면 1대로 보지만, 별표 2 비고는 소수점 이하 0.5 이상만 1대로 봅니다. 계산값에 소수가 있으면 확인해야 합니다.',
    },
    {
      uses: ['단독주택'],
      exceptUses: ['다가구주택'],
      fromSqm: '150.01',
      note: '별표의 문구가 1대에 더하는지 분명하지 않아 시행령 별표 1 제4호처럼 1대에 더해 계산했습니다. 확인해야 합니다.',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('85'),
      facilityText: '1. 위락시설',
      criteriaText: '․시설면적 85제곱미터당 1대',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('130'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원은 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '․시설면적 130제곱미터당 1대',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      formula: perSqm('160'),
      facilityText: '3. 제1종 근린생활시설, 제2종근린생활시설, 숙박시설',
      criteriaText: '․시설면적 160제곱미터당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택 제외)',
      criteriaText:
        '․시설면적 50제곱미터 초과\n150제곱미터이하 : 1대\n․시설면적 150제곱미터초과 : 150제곱\n미터를 초과하는 100제곱미터당 1대를\n더한 대수',
    },
    {
      key: '제5호',
      uses: ['공동주택'],
      formula: BY_HOUSEHOLDS,
      facilityText: '5. 공동주택',
      criteriaText:
        '․세대당 1.4대 이상으로 한다. 다만, 전용면적\n85제곱미터를 초과한 경우는 세대당 1.5대\n이상으로 한다.',
    },
    {
      key: '제5호의2',
      uses: ['오피스텔', '다가구주택'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5의2. 다가구주택, 업무시설 중 오피스텔,「주택법 시행령」제3조제1항제2호에 따른 원룸형 주택',
      criteriaText: '․세대(가구)당 1대 이상으로 한다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '․골프장 1홀당 10대\n․골프연습장 1타석당 1대\n․옥외수영장 정원 15명당 1대\n․관람장 정원 100명당 1대',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '7. 수련시설, 공장(아파트형 제외), 발전시설',
      criteriaText: '․시설면적 350제곱미터당 1대',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '8. 창고시설',
      criteriaText: '․시설면적 400제곱미터당 1대',
    },
    {
      key: '제9호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('300'),
      facilityText: '9. 그 밖의 건축물',
      criteriaText: '․시설면적 300제곱미터당 1대',
    },
    exemption(
      '가. 제1종 근린생활시설중 변전소․양수장․정수장․대피소․공중화장 실과 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원․수녀원․제실 및 사당\n다. 동물 및 식물관련시설(도축장 및 도계장 제외)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없는 한「건축법시행령」별표 1에 따른 시설물에 의하되, 다음 각목의 어느 하나에 해당하는 시설물을 건축 또는 설치하고자 하는 경우 부설주차장을 설치하지 아니할 수 있다.',
    ),
  ],
})
