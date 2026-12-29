import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_USES,
  INDUSTRIAL,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  SEATED,
  detachedHouse,
  fromDecree,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 성주군 주차장 조례 제15조제2항, 별표 4. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경상북도 성주군',
  title: '성주군 주차장 조례',
  serialNo: '2082529',
  promulgationNo: '2610',
  effectiveFrom: '2025-10-30',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2082529',
  article: '제15조제2항, 별표 4',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['공장'],
      exceptUses: ['지식산업센터'],
      fromSqm: '10000',
      note: '시설면적 1만㎡ 이상인 공장은 400㎡당 1대로 합니다(조례 제15조제2항 단서).',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('90'),
      facilityText: '1. 위락시설',
      criteriaText: '가. 시설면적 90㎡당 1대(시설면적/90㎡)',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: [...SEATED, '정신병원', '요양병원', '격리병원', '오피스텔'],
      formula: perSqm('135'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원은 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '가. 시설면적 135㎡당 1대(시설면적/135㎡)',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('180'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목은 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText: '가. 시설면적 180㎡당 1대(시설면적/180㎡)',
    },
    {
      key: '제4호',
      region: '도시지역',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택 (다가구주택은 제외한다)',
      criteriaText:
        '가. 시설면적 50㎡ 초과 150㎡ 이하 : 1대\n(단, 「국토의 계획 및 이용에 관한 법률」제6조제2호에 따른 관리지역(지구단위계획구역은 제외)의 경우 시설면적 100㎡ 초과 150㎡이하 : 1대)\n나. 시설면적 150㎡ 초과 : 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수 [1+{(시설면적 - 150㎡)/100㎡}]',
    },
    {
      key: '제4호-2',
      region: '관리지역',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('100', '150', '100'),
      facilityText: '4. 단독주택 (다가구주택은 제외한다)',
      criteriaText:
        '가. 시설면적 50㎡ 초과 150㎡ 이하 : 1대\n(단, 「국토의 계획 및 이용에 관한 법률」제6조제2호에 따른 관리지역(지구단위계획구역은 제외)의 경우 시설면적 100㎡ 초과 150㎡이하 : 1대)\n나. 시설면적 150㎡ 초과 : 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수 [1+{(시설면적 - 150㎡)/100㎡}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사는 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '가. 주택의 전용면적의 합계를 기준으로 하여 아래에서 정하는 면적당 대수의 비율로 산정한 주차대수(소수점 이하의 끝수는 1대로 본다)이상의 주차장을 설치하되, 세대(호)당 주차대수가 1대 이상이 되도록 하여야 한다\n○전용면적 85㎡이하 : 주차장설치기준 1대/95㎡\n○전용면적 85㎡초과 :주차장설치기준 1대/75㎡\n나. 주택법시행령제10조제1항제1호에따른원룸형주택은 세대당주차대수가0.9대(세대당 전용면적이 30제곱미터미만인 경우 0.75대)이상이 되도록 주차장을 설치하여야 한다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '가. 골프장 : 1홀당 10대(홀의 수 × 10)\n나. 골프연습장 : 1타석당 1대(타석의 수 × 1)\n다. 옥외수영장 : 정원 15명당 1대(정원/15명)\n라. 관람장 : 정원 100명당 1대(정원/100명)',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('315'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '가. 시설면적 315㎡당 1대(시설면적/315㎡)',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('360'),
      facilityText: '8. 창고시설',
      criteriaText: '가. 시설면적 360㎡당 1대(시설면적/360㎡)',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('360'),
      facilityText: '9. 학생용 기숙사',
      criteriaText: '가. 시설면적 360㎡당 1대(시설면적/360㎡)',
    },
    {
      key: '제10호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('270'),
      facilityText: '10 그 밖의 건축물',
      criteriaText: '가. 시설면적 270㎡당 1대(시설면적/270㎡)',
    },
    ...fromDecree('제15조제2항', {keys: ['비고 제1호']}),
  ],
})
