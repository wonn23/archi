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
  SEATED,
  detachedHouse,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 화성시 주차장 설치 및 관리 조례 제16조제1항, 별표 3. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 화성시',
  title: '화성시 주차장 설치 및 관리 조례',
  serialNo: '2186279',
  promulgationNo: '2656',
  effectiveFrom: '2026-11-13',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2186279',
  article: '제16조제1항, 별표 3',
  managementZones: [],
  reviewConditions: [
    {
      addressPrefixes: [
        '경기도 화성시 우정읍 국화리',
        '경기도 화성시 서신면 제부리',
      ],
      note: '육상 교통이 불가능한 섬 지역은 산정한 대수의 50%까지 완화할 수 있습니다(조례 제16조제1항 단서).',
    },
    {
      uses: ['생활숙박시설'],
      note: '면적 기준과 호실당 대수 가운데 많은 쪽을 적용합니다. 호실 수를 확인해야 합니다.',
    },
    NO_EXEMPTION_CONDITION,
  ],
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
        '2. 문화 및 집회시설(관람장을 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원, 요양병원, 격리병원을 제외한다), 운동시설(골프장, 골프연습장, 옥외수영장을 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '시설면적 100㎡당 1대',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: [...ALL_PUBLIC_NEIGHBORHOOD, '생활숙박시설'],
      formula: perSqm('135'),
      facilityText:
        '3. 제1종근린생활시설(「건축법 시행령」 별표 1 제3호 바목 및 사목을 제외한다), 제2종근린생활시설, 숙박시설',
      criteriaText:
        '○ 시설면적 135㎡당 1대\n○ 숙박시설 중 생활숙박시설은 100㎡당 1대 또는 실당 0.7대로 하며 이중 주차대수가 많은 것을 적용한다.',
    },
    {
      key: '제3호-2',
      uses: ['생활숙박시설'],
      formula: perSqm('100'),
      facilityText:
        '3. 제1종근린생활시설(「건축법 시행령」 별표 1 제3호 바목 및 사목을 제외한다), 제2종근린생활시설, 숙박시설',
      criteriaText:
        '○ 시설면적 135㎡당 1대\n○ 숙박시설 중 생활숙박시설은 100㎡당 1대 또는 실당 0.7대로 하며 이중 주차대수가 많은 것을 적용한다.',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택 제외한다)',
      criteriaText:
        '○시설면적 50㎡ 초과 150㎡ 이하 : 1대\n○시설면적 150㎡ 초과 : 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수\n[1대+{(시설면적-150㎡)/100㎡}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사 제외), 업무시설 중 오피스텔',
      criteriaText:
        '○「주택건설기준 등에 관한 규정」제27조 제1항에 따라 산정된 주차대수로 하되, 세대․가구․호실 당 주차대수가 1대 이상이 되도록 한다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '골프장 1홀당 13대, 골프연습장 1타석당 1.3대, 옥외수영장 정원 10명당 1대, 관람장 정원 80명당 1대',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText:
        '「주차장법 시행령」 [별표 1]의 기준을 따른다.\n(영 별표 1 제7호: 시설면적 350㎡당 1대)',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '8. 창고시설',
      criteriaText:
        '「주차장법 시행령」 [별표 1]의 기준을 따른다.\n(영 별표 1 제8호: 시설면적 400㎡당 1대)',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '9. 학생용 기숙사',
      criteriaText:
        '「주차장법 시행령」 [별표 1]의 기준을 따른다.\n(영 별표 1 제9호: 시설면적 400㎡당 1대)',
    },
    {
      key: '제10호',
      uses: ['도시형생활주택'],
      formula: BY_HOUSEHOLDS,
      facilityText: '10. 도시형 생활주택(원룸형 주택)',
      criteriaText:
        '○ 세대당 0.9대(세대당 전용면적이 30㎡ 미만인 경우 0.7대)이상\n○ 산정된 주차대수 소수점 이하의 끝수는 이를 한 대로 본다.',
    },
    {
      key: '제10호의2',
      uses: ['데이터센터'],
      formula: perSqm('400'),
      facilityText: '10의2. 방송통신시설 중 데이터 센터',
      criteriaText:
        '「주차장법 시행령」 별표 1의 기준을 따른다.\n(영 별표 1 제10호: 시설면적 400㎡당 1대)',
    },
    {
      key: '제11호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '11. 그 밖의 건축물',
      criteriaText: '시설면적 200㎡당 1대',
    },
  ],
})
