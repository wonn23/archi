import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  BY_HOUSEHOLDS,
  BY_ROOMS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  INDUSTRIAL,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  NO_EXEMPTION_CONDITION,
  PUBLIC_NEIGHBORHOOD,
  SEATED,
  detachedHouse,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 대구광역시 주차장 설치 및 관리 조례 제15조, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '대구광역시',
  title: '대구광역시 주차장 설치 및 관리 조례',
  serialNo: '2091151',
  promulgationNo: '6420',
  effectiveFrom: '2025-12-10',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2091151',
  article: '제15조, 별표 2',
  managementZones: [],
  reviewConditions: [
    {
      uses: ['단독주택'],
      exceptUses: ['다가구주택'],
      fromSqm: '150.01',
      note: '별표의 문구가 1대에 더하는지 분명하지 않아 시행령 별표 1 제4호처럼 1대에 더해 계산했습니다. 확인해야 합니다.',
    },
    NO_EXEMPTION_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('70'),
      facilityText: '1. 위락시설',
      criteriaText: '시설면적 70㎡당 1대',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원·요양병원 및 격리병원은 제외한다), 운동시설(골프장·골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '시설면적 100㎡당 1대',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: [...PUBLIC_NEIGHBORHOOD, '생활숙박시설'],
      formula: perSqm('150'),
      facilityText:
        '3. 제1종 근린생활시설【｢건축법 시행령｣ 별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)은 제외한다】, 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '시설면적 150㎡당 1대\n다만, 생활숙박시설은 호실당 1대로 한다.',
    },
    {
      key: '제3호-2',
      uses: ['생활숙박시설'],
      formula: BY_ROOMS,
      facilityText:
        '3. 제1종 근린생활시설【｢건축법 시행령｣ 별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)은 제외한다】, 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '시설면적 150㎡당 1대\n다만, 생활숙박시설은 호실당 1대로 한다.',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '시설면적 50㎡ 초과 150㎡ 이하는 1대,\n시설면적 150㎡ 초과하는 100㎡당 1대를 더한 대수',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사는 제외한다),업무시설 중 오피스텔',
      criteriaText:
        '○ 다가구주택\n「주택건설기준 등에 관한 규정」 제27조제1항에 따라 산정된 주차대수(전용면적은 공동주택 전용면적 산정방법을 따른다)로 하되, 주차대수가 세대당 1대에 미달되는 경우에는 세대당 1대(전용면적이 30제곱미터이하인 경우에는 0.75대) 이상으로 한다.\n○ 공동주택(기숙사는 제외한다), 업무시설 중 오피스텔\n「주택건설기준 등에 관한 규정」 제27조제1항에 따라 산정된 주차대수(오피스텔의 전용면적은 공동주택 전용면적 산정방법을 따른다)로 하되, 주차대수가 세대당 1대에 미달되는 경우에는 세대당(오피스텔에서 호실별로 구분되는 경우에는 호실당) 1대(전용면적이 30제곱미터이하인 경우에는 0.5대, 60제곱미터 이하인 경우 1대)이상으로 한다.\n○「주택법 시행령」제10조제1항제1호에 따른 도시형 생활주택(원룸형 주택)\n「주택건설기준 등에 관한 규정」제27조제1항에 따라 산정된 주차대수로 하되, 세대당 주차대수 0.9대(전용면적이 30제곱미터 미만인 경우에는 0.7대)이상으로 한다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '골프장: 1홀 당 10대\n골프연습장: 1타석 당 1대\n옥외수영장: 정원 15명당 1대\n관람장: 정원 100명당 1대',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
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
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '9. 학생용 기숙사',
      criteriaText: '시설면적 400㎡당 1대',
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
