import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  NURSING_HOSPITAL_CONDITION,
  SEATED,
  detachedHouse,
  fromDecree,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 김포시 주차장 조례 제15조, 별표 3. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 김포시',
  title: '김포시 주차장 조례',
  serialNo: '2171011',
  promulgationNo: '2322',
  effectiveFrom: '2026-09-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2171011',
  article: '제15조, 별표 3',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [MONASTERY_CONDITION, NURSING_HOSPITAL_CONDITION],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('60'),
      facilityText: '1. 위락시설',
      criteriaText: '- 시설면적 60제곱미터당 1대',
    },
    {
      key: '제2호',
      uses: [
        '판매시설',
        '운수시설',
        '의료시설',
        '운동시설',
        '업무시설',
        '방송통신시설 방송국',
        '장례시설',
      ],
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양소 및 격리병원을 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장을 제외한다), 업무시설(외국공관 및 오피스텔을 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText:
        '- 시설면적 100제곱미터당 1대\n단, 문화 및 집회시설(관람장을 제외한다), 종교시설의 경우 75제곱미터당 1대',
    },
    {
      key: '제2호-2',
      uses: ['문화 및 집회시설', '종교시설'],
      excludedUses: ['관람장'],
      formula: perSqm('75'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양소 및 격리병원을 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장을 제외한다), 업무시설(외국공관 및 오피스텔을 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText:
        '- 시설면적 100제곱미터당 1대\n단, 문화 및 집회시설(관람장을 제외한다), 종교시설의 경우 75제곱미터당 1대',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('134'),
      facilityText:
        '3. 제1종 근린생활시설(건축법시행령 별표 1 제3호 바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText: '- 시설면적 134제곱미터당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '134', '87'),
      facilityText: '4. 단독주택(다가구주택을 제외한다)',
      criteriaText:
        '- 시설면적 50제곱미터 초과 134제곱미터 이하 : 1대\n- 시설면적 134제곱미터 초과 : 1대에 134제곱미터를 초과하는 87제곱미터당 1대를 더한 대수',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사는 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '- 전용면적을 기준으로 85제곱미터이하인 경우 전용면적의 합계를 기준으로 70제곱미터당 1대, 전용면적이 85제곱미터를 초과하는 경우 전용면적의 합계를 기준으로 65제곱미터당 1대로 한다. 다만, 전용면적 합계를 기준으로 산출된 주차대수가 세대(가구, 호 또는 실을 말한다)당 1대 미만일 경우 세대(가구, 호 또는 실을 말한다)당 1대(전용면적이 60제곱미터이하인 경우에는 0.7대) 이상으로 한다. 이 경우 다가구주택 및 오피스텔의 전용면적은 공동주택의 전용면적 산정기준에 따른다.\n- 「주택법」에 따른 사업계획 승인 대상은 「주택건설기준 등에 관한 규정」에 따른다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '- 골프장 : 1홀당 10대\n- 골프연습장 : 1타석당 1대\n- 옥외수영장 : 정원 15명당 1대\n- 관람장 : 정원 100명당 1대',
    },
    {
      key: '제7호',
      uses: ['수련시설', '발전시설'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('250'),
      facilityText: '7. 수련시설, 공장 (아파트형 공장은 제외한다), 발전시설',
      criteriaText:
        '- 시설면적 250제곱미터당 1대\n단, 공장(아파트형 공장은 제외한다)의 경우 350제곱미터당 1대',
    },
    {
      key: '제7호-2',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '7. 수련시설, 공장 (아파트형 공장은 제외한다), 발전시설',
      criteriaText:
        '- 시설면적 250제곱미터당 1대\n단, 공장(아파트형 공장은 제외한다)의 경우 350제곱미터당 1대',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '8. 창고시설',
      criteriaText: '- 시설면적 400제곱미터당 1대',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '9. 학생용 기숙사',
      criteriaText: '- 시설면적 400제곱미터당 1대',
    },
    {
      key: '제10호',
      uses: ['데이터센터'],
      formula: perSqm('400'),
      facilityText: '10. 방송통신시설 중 데이터센터',
      criteriaText: '- 시설면적 400제곱미터당 1대',
    },
    {
      key: '제11호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '11. 그 밖의 건축물',
      criteriaText: '- 시설면적 200제곱미터당 1대',
    },
    ...fromDecree('제15조', {keys: ['비고 제1호']}),
  ],
})
