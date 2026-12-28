import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_ROOMS,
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
} from '@/rule/parking-requirements/seed/standard-parts'

/** 구리시 주차장 조례 제24조제1항, 별표 6. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 구리시',
  title: '구리시 주차장 조례',
  serialNo: '2119297',
  promulgationNo: '2396',
  effectiveFrom: '2026-04-06',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2119297',
  article: '제24조제1항, 별표 6',
  managementZones: [],
  reviewConditions: [MONASTERY_CONDITION],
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
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원·요양병원 및 격리병원은 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '시설면적 100㎡당 1대',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: [...ALL_PUBLIC_NEIGHBORHOOD, '생활숙박시설'],
      formula: perSqm('134'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '시설면적 134㎡당 1대. 다만, 숙박시설중 생활숙박시설에 대하여는 세대당 0.6대(세대당 전용면적이 30㎡ 미만인 경우에는 0.5대)이상으로 한다.',
    },
    {
      key: '제3호-2',
      uses: ['생활숙박시설'],
      formula: BY_ROOMS,
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '시설면적 134㎡당 1대. 다만, 숙박시설중 생활숙박시설에 대하여는 세대당 0.6대(세대당 전용면적이 30㎡ 미만인 경우에는 0.5대)이상으로 한다.',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '100', '85'),
      facilityText: '4. 단독주택(다가구주택을 제외한다)',
      criteriaText:
        '시설면적 50㎡ 초과 100㎡ 이하 : 1대\n시설면적 100㎡ 초과 : 1대에 100㎡를 초과하는 85㎡당 1대를 더한 대수\n〔1+〈(시설면적-100㎡)/85㎡〉〕',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사는 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '「주택건설기준 등에 관한 규정」 제27조제1항에 따라 산정된 주차대수. 이 경우 다가구주택 및 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따른다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '․골프장은 1홀당 15대(홀의 수×15)\n․골프연습장은 1타석당 1.5대(타석의 수 ×1.5)\n․옥외수영장은 정원 10명당 1대(정원/10명)\n․관람장은 정원 70명당 1대(정원/70명)',
    },
    {
      key: '제7호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '7. 그 밖의 건축물',
      criteriaText: '시설면적 200㎡당 1대',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소ㆍ양수장ㆍ정수장ㆍ대피소ㆍ공중화장실, 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원ㆍ수녀원ㆍ제실 및 사당\n다. 동물 및 식물관련시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없는 한 「건축법 시행령」별표 1에 따른 시설물에 따르되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축 또는 설치하려는 경우에는 부설주차장을 설치하지 않을 수 있다.',
    ),
  ],
})
