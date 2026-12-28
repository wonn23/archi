import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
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
  exemption,
  perSqm,
  perSqmFrom,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 포천시 주차장 설치 및 관리 조례 제18조제2항, 별표 3. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 포천시',
  title: '포천시 주차장 설치 및 관리 조례',
  serialNo: '2095709',
  promulgationNo: '1827',
  effectiveFrom: '2025-12-22',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2095709',
  article: '제18조제2항, 별표 3',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [MONASTERY_CONDITION],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('70'),
      facilityText: '1. 위락시설',
      criteriaText: '○시설면적 70㎡당 1대',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다),종교시설, 판매시설, 운수시설, 의료시설(정신병원․요양병원 및 격리병원은 제외한다), 운동시설(골프장․골프연습장 및 옥외수영장 을 제외한다),업무시설(외국공관 및 오피스 텔은 제외한다), 방송통신시설 중 방송국, 장례예식장',
      criteriaText: '○시설면적 100㎡당 1대',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('150'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText: '○시설면적 150㎡당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택을 제외한다)',
      criteriaText:
        '○시설면적 50㎡ 초과 150㎡ 이하 : 1대\n○시설면적 150㎡ 초과 : 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수\n［ 1 +｛(시설면적-150㎡)/100㎡｝〕',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사를 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '○ 전용면적 85㎡ 이하 : 세대당 또는 호실별 1대 이상\n○ 전용면적 85㎡ 초과 : 70㎡당 1대\n(「건축법 시행령」 별표 1 제2호가목에 따른 아파트의 경우에는 세대당 1.3대 이상)',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○골프장: 1홀당 10대(홀의 수×10)\n○골프연습장: 1타석당 1대(타석의 수×1)\n○옥외수영장: 정원 15인당 1.0대(정원/15명)\n○관람장: 정원 100인당 1대(정원/100명) 70으로?',
    },
    {
      key: '제7호',
      uses: ['수련시설', '발전시설', '창고시설'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('300'),
      facilityText:
        '7. 수련시설, 공장(아파트형은 제외한다), 발전시설, 창고시설',
      criteriaText:
        '○ 시설면적 300㎡당 1대(시설면적/300㎡)\n(시설면적 1만 제곱미터 이상인 공장은 350 ㎡ 당 1대)',
    },
    {
      key: '제7호-2',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqmFrom('300', '10000', '350'),
      facilityText:
        '7. 수련시설, 공장(아파트형은 제외한다), 발전시설, 창고시설',
      criteriaText:
        '○ 시설면적 300㎡당 1대(시설면적/300㎡)\n(시설면적 1만 제곱미터 이상인 공장은 350 ㎡ 당 1대)',
    },
    {
      key: '제8호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '8. 그 밖의 건축물',
      criteriaText: '○시설면적 200㎡당 1대(시설면적/200㎡)',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소ㆍ양수장ㆍ정수장ㆍ대피소ㆍ공중화장실, 그 밖의 이와 유사한 시설\n나. 종교시설 중 수도원ㆍ수녀원ㆍ제실 및 사당\n다. 동물 및 식물관련시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없는 한 「건축법 시행령」 별표 1에 따른 시설물에 따르되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축 또는 설치하려는 경우에는 부설주차장을 설치하지 아니할 수 있다.',
    ),
  ],
})
