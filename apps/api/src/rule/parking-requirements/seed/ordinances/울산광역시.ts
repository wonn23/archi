import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  SEATED,
  detachedHouse,
  fromDecree,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 울산광역시 주차장 설치 및 관리 조례 제13조제1항, 별표 6. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '울산광역시',
  title: '울산광역시 주차장 설치 및 관리 조례',
  serialNo: '2026989',
  promulgationNo: '3088',
  effectiveFrom: '2025-04-03',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2026989',
  article: '제13조제1항, 별표 6',
  managementZones: [],
  reviewConditions: [
    {
      uses: ['공장', '발전시설'],
      note: '국가산업단지 안의 석유정제·화학제품·발전시설 공장은 400㎡당 1대입니다(별표 6 제9호 단서).',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('67'),
      facilityText: '1. 위락시설',
      criteriaText: '시설면적 67㎡당 1대',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장 제외), 종교시설, 판매시설, 운수시설, 의료시설(정신병원‧요양병원 및 격리병원 제외), 운동시설(골프장‧골프연습장 및 옥외수영장 제외), 업무시설(외국공관 및 오피스텔 제외), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '시설면적 100㎡당 1대',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('134'),
      facilityText:
        '3. 제1종 근린생활시설(건축법시행령 별표 1 제3호바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText: '시설면적 134㎡당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택을 제외)',
      criteriaText:
        '시설면적 50㎡ 초과 150㎡ 이하는 1대\n시설면적 150㎡ 초과의 경우는 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사를 제외한다), 업무시설중 오피스텔',
      criteriaText:
        '「주택건설 기준 등에 관한 규정」 제27조제1항에 따라 산정된 주차대수, 이 경우 다가구주택 및 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따른다. 다만, 오피스텔은 주차대수가 세대(호실)당 1대에 미달되는 경우에는 세대(호실)당 1대 이상',
    },
    {
      key: '제6호',
      uses: ['도시형생활주택'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '6. 「주택법 시행령」 제10조제1항제1호에 따른 도시형 생활주택의 소형 주택',
      criteriaText:
        '세대당 주차대수 0.9대 이상(전용면적 30㎡미만인 경우 0.7대)',
    },
    {
      key: '제7호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '7. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText: '골 프 장\n골프연습장\n옥외수영장\n관 람 장',
    },
    {
      key: '제8호',
      uses: ['수련시설'],
      formula: perSqm('233'),
      facilityText: '8. 수련시설',
      criteriaText: '시설면적 233㎡당 1대',
    },
    {
      key: '제9호',
      uses: ['공장', '발전시설'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '9. 공장(아파트형은 제외), 발전시설',
      criteriaText:
        '시설면적 350㎡당 1대 다만, 국가산업단지내 공장용 건축물(석유정제시설·화학제품시설·발전시설에 한함)은 400㎡당 1대',
    },
    {
      key: '제10호',
      uses: ['창고시설'],
      formula: perSqm('266'),
      facilityText: '10. 창고시설',
      criteriaText: '시설면적 266㎡당 1대',
    },
    {
      key: '제11호',
      uses: ['데이터센터'],
      formula: perSqm('400'),
      facilityText: '11. 방송통신시설 중 데이터센터',
      criteriaText: '시설면적 400㎡당 1대',
    },
    {
      key: '제12호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '12. 그 밖의 건축물',
      criteriaText: '시설면적 200㎡당 1대',
    },
    ...fromDecree('제13조제1항', {keys: ['비고 제1호']}),
  ],
})
