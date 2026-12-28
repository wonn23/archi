import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  NO_EXEMPTION_CONDITION,
  SEATED,
  detachedHouse,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 부천시 주차장 설치 및 관리 조례 제22조제1항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 부천시',
  title: '부천시 주차장 설치 및 관리 조례',
  serialNo: '2130259',
  promulgationNo: '4326',
  effectiveFrom: '2026-05-18',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2130259',
  article: '제22조제1항, 별표 2',
  managementZones: [],
  reviewConditions: [NO_EXEMPTION_CONDITION],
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
      uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
      excludedUses: [...ALL_PUBLIC_NEIGHBORHOOD, '다중생활시설'],
      formula: perSqm('134'),
      facilityText:
        '3. 제1종 근린생활시설(건축법시행령 별표 1 제3호 바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '시설면적 134㎡당 1대. 다만, 숙박시설 및 제2종 근린생활시설에 해당하는 고시원은 시설면적 100㎡당 1대',
    },
    {
      key: '제3호-2',
      uses: ['숙박시설', '다중생활시설'],
      formula: perSqm('100'),
      facilityText:
        '3. 제1종 근린생활시설(건축법시행령 별표 1 제3호 바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '시설면적 134㎡당 1대. 다만, 숙박시설 및 제2종 근린생활시설에 해당하는 고시원은 시설면적 100㎡당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다중주택', '다가구주택'],
      formula: detachedHouse('50', '134', '87'),
      facilityText: '4. 단독주택(다중주택 및 다가구주택을 제외한다)',
      criteriaText:
        '시설면적 50㎡이상 134㎡이하의 경우에는 1대, 시설면적 134㎡초과의 경우에는 1대에 134㎡를 초과하는 87㎡당 1대를 더한 대수',
    },
    {
      key: '제5호',
      uses: ['오피스텔', '다중주택', '다가구주택', '공동주택'],
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다중주택, 다가구주택, 공동주택(기숙사를 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '- 전용면적을 기준으로 85㎡ 이하인 경우 전용면적의 합계를 기준으로 70㎡당 1대, 전용면적이 85㎡를 초과하는 경우 전용면적의 합계를 기준으로 65㎡당 1대로 한다. 다만, 전체 주차대수가 세대당 또는 호실당 1대에 미달되는 경우에는 세대 또는 호실당 1대 이상으로 하며, 「주택법」에 따른 사업계획 승인 대상 도시형 생활주택(아파트형 주택)은 세대당 전용면적이 30㎡ 이상 60㎡ 이하인 경우에는 0.9대, 세대당 전용면적이 30㎡ 미만인 경우에는 0.75대 이상으로 함.\n- 다중주택은 전용면적 60㎡ 당 1대로 한다. 다만, 세대(호실)당 0.7대에 미달되는 경우에는 세대(호실)당 0.7대 이상으로 함.\n- 「공공주택 특별법」제43조에 따른 공공매입임대주택(청년형 매입임대주택)은 세대당 전용면적이 35㎡ 이상 60㎡ 이하인 경우에는 0.7대 이상으로 함.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '골프장 1홀당 15대\n골프연습장 0.7타석당 1대\n옥외수영장 정원 10명당 1대\n관람장 정원 70명당 1대',
    },
    {
      key: '제7호',
      uses: ['노인복지주택'],
      formula: perSqm('100'),
      facilityText:
        '7. 노유자시설 중 노인복지시설(단독주택과 공동주택에 해당하지 아니하는 것을 말한다)로서 노인복지주택',
      criteriaText: '시설면적 100㎡당 1대',
    },
    {
      key: '제8호',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('233'),
      facilityText: '8. 공장(아파트형은 제외한다.)',
      criteriaText: '시설면적 233㎡ 당 1대',
    },
    {
      key: '제9호',
      uses: ['창고시설'],
      formula: perSqm('267'),
      facilityText: '9. 창고시설',
      criteriaText: '시설면적 267㎡ 당 1대',
    },
    {
      key: '제10호',
      uses: ['데이터센터'],
      formula: perSqm('400'),
      facilityText: '10. 방송통신시설 중 데이터센터',
      criteriaText: '시설면적 400㎡ 당 1대',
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
