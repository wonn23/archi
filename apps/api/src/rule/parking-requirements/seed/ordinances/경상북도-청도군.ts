import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  INDUSTRIAL,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  NURSING_HOSPITAL_CONDITION,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 청도군 주차장 조례 제13조, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경상북도 청도군',
  title: '청도군 주차장 조례',
  serialNo: '1411018',
  promulgationNo: '2278',
  effectiveFrom: '2019-09-26',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1411018',
  article: '제13조, 별표 2',
  managementZones: [],
  reviewConditions: [MONASTERY_CONDITION, NURSING_HOSPITAL_CONDITION],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('100'),
      facilityText: '1. 위락시설',
      criteriaText: '○ 시설면적 100㎡당 1대(시설면적/100㎡)',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('150'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설 (정신병원․요양소 및 격리병원은 제외한다), 운동시설(골프장․골프연습장 및 옥외수영 장은 제외한다), 업무시설(외국공관 및 오피 스텔은 제외한다), 방송통신시설중 방송국, 장례식장',
      criteriaText: '○ 시설면적 150㎡당 1대(시설면적/150㎡)',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('200'),
      facilityText:
        '3. 제1종 근린생활시설(건축법시행령 별표1 제3호 바목 및 사목은 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText: '○ 시설면적 200㎡당 1대(시설면적/200㎡)',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('75', '150', '100'),
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '○ 시설면적 75㎡ 초과 150㎡이하 : 1대\n○ 시설면적 150㎡초과 : 1대에 150㎡를\n초과하는 100㎡당 1대를 더한 대수\n[1+{(시설면적-150㎡)/100㎡}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사는 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '○「주택건설기준 등에 관한 규정」 제27조\n제1항에 따라 산정된 주차대수. 이 경우\n다가구주택 및 오피스텔의 전용면적은\n공동주택의 전용면적 산정방법을 따른다.\n다만, 도시형 생활주택중 원룸형 주택은\n세대당 0.5대, 기숙사형 주택은 0.3대로 한다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장 : 1홀당 10대(홀의 수 ×10)\n○ 골프연습장 : 1타석당 1대(타석의 수 ×1)\n○ 옥외수영장 : 정원 15명당 1대(정원/15명)\n○ 관람장 : 정원 100명당 1대(정원/100명)',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '○ 시설면적 350㎡당 1대(시설면적/350㎡)',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '8. 창고시설',
      criteriaText: '○ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제9호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('300'),
      facilityText: '9. 그 밖의 건축물',
      criteriaText: '○ 시설면적 300㎡당 1대(시설면적/300㎡)',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소·양수장·정수장·대피소·공중화장실, 그 밖의 이와 유사한 시설\n나. 종교시설 중 수도원·수녀원·제실 및 사당\n다. 동물 및 식물관련시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없는 한 「건축법 시행령」 별표 1에 따른 시설물에 의하되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축 또는 설치 하려는 경우에는 부설주차장을 설치하지 아니할 수 있다.',
    ),
  ],
})
