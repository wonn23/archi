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

/** 하동군 주차장 조례 제14조제1항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경상남도 하동군',
  title: '하동군 주차장 조례',
  serialNo: '2190715',
  promulgationNo: '2787',
  effectiveFrom: '2026-11-30',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2190715',
  article: '제14조제1항, 별표 2',
  managementZones: [],
  reviewConditions: [NO_EXEMPTION_CONDITION],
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
        '2. 문화 및 집회시설(관람장을 제외한다), 판매 및 영업시설, 의료시설(정신병원·요양소 및 경리병원을 제외한다), 운동시설(골프장·골프연습장 및 옥외수영장을 제외한다), 업무시설(오피스텔을 제외한다), 공공용 시설 중 방송국',
      criteriaText: '시설면적 150㎡당 1대',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('200'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 [별표 1] 제3호바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText: '시설면적 200㎡당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '시설면적 50㎡초과 150㎡이하 : 1대\n시설면적 150㎡초과 : 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수〔1+(시설면적-150)/100㎡〕',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사를 제외한다), 업무시설중 오피스텔',
      criteriaText:
        '전용면적 75㎡당 1대(세대당 전용면적이 60㎡이하의 경우에는 0.7대 이상)',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '골프장의 경우에는 1홀당 10대,\n골프연습장의 경우에는 1타석당 1대,\n옥외수영장의 경우에는 정원 15인당 1대,\n관람장의 경우에는 정원 100인당 1대',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      formula: perSqm('360'),
      facilityText: '7. 수련시설, 공장, 발전시설',
      criteriaText: '시설면적 360㎡당 1대',
    },
    {
      key: '제8호',
      uses: ['창고시설', '학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '8. 창고시설, 학생용 기숙사',
      criteriaText: '시설면적 400㎡당 1대',
    },
    {
      key: '제9호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('300'),
      facilityText: '9. 기타 건축물',
      criteriaText: '시설면적 300㎡당 1대',
    },
  ],
})
