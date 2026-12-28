import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  INDUSTRIAL,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
  perSqmFrom,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 군산시 주차장 조례 제13조의2제2항, 별표 4. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '전북특별자치도 군산시',
  title: '군산시 주차장 조례',
  serialNo: '2193903',
  promulgationNo: '2508',
  effectiveFrom: '2026-12-11',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2193903',
  article: '제13조의2제2항, 별표 4',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      addressPrefixes: ['전북특별자치도 군산시 옥도면'],
      note: '연육교가 연결된 섬(야미도·신시도·무녀도·선유도·장자도)을 뺀 도서지역에는 별표 4를 적용하지 않습니다(조례 제13조의2제2항 단서).',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('80'),
      facilityText: '1.위락시설',
      criteriaText: '시설면적 80㎡ 당 1대 (시설면적 / 80㎡)',
    },
    {
      key: '제2호',
      uses: [
        '문화 및 집회시설',
        '판매시설',
        '의료시설',
        '업무시설',
        '종교시설',
      ],
      excludedUses: [
        '관람장',
        '정신병원',
        '요양병원',
        '격리병원',
        '오피스텔',
        '전시장',
        '동식물원',
        '예식장',
      ],
      formula: perSqm('100'),
      facilityText:
        '2.문화 및 집회시설(관람장, 전시장, 동·식물원을 제외한다), 판매 및 영업시설(건축법시행령 별표 1 제6호 라목 내지 사목을 제외한다), 의료시설(정신병원·요양병원 및 격리병원을 제외한다)업무시설, 종교시설, 장례식장',
      criteriaText:
        '시설면적 100㎡당 1대(시설면적/100㎡) 단, 예식장．장례식장은 75㎡당 1대 (시설면적/75㎡)',
    },
    {
      key: '제2호-2',
      uses: ['예식장', '장례시설'],
      formula: perSqm('75'),
      facilityText:
        '2.문화 및 집회시설(관람장, 전시장, 동·식물원을 제외한다), 판매 및 영업시설(건축법시행령 별표 1 제6호 라목 내지 사목을 제외한다), 의료시설(정신병원·요양병원 및 격리병원을 제외한다)업무시설, 종교시설, 장례식장',
      criteriaText:
        '시설면적 100㎡당 1대(시설면적/100㎡) 단, 예식장．장례식장은 75㎡당 1대 (시설면적/75㎡)',
    },
    {
      key: '제3호',
      uses: [
        '운동시설',
        '방송통신시설 방송국',
        '전시장',
        '동식물원',
        '운수시설',
        '숙박시설',
      ],
      excludedUses: ['골프장', '골프연습장', '옥외수영장'],
      formula: perSqm('120'),
      facilityText:
        '3. 운동시설(골프장·골프연습장·옥외 수영장을 제외한다), 공공용시설중 방송국, 전시장, 동·식물원, 여객자동차 터미널 및 화물터미널, 철도역사, 공항 시설, 항만시설 및 종합여객시설, 숙박시설',
      criteriaText: '시설면적 120㎡당 1대(시설면적/120㎡)',
    },
    {
      key: '제4호',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqmFrom('200', '1000', '160'),
      facilityText:
        '4. 제1종 근린생활시설(건축법시행령 별표 1 제3호 바목 및 사목을 제외한다), 제2종 근린생활시설',
      criteriaText:
        '시설면적 160㎡당 1대 (시설면적/160㎡) 건축연면적 1,000㎡미만인 경우에는 200㎡당 1대 (시설면적/200㎡)',
    },
    {
      key: '제5호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('75', '150', '100'),
      facilityText: '5. 단독주택( 다세대주택을 제외한다)',
      criteriaText:
        '시설면적 75㎡초과 150㎡이하는 1대, 시설면적 150㎡초과의 경우는 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수 [1+{(시설면적-150㎡)/100㎡}]',
    },
    {
      key: '제6호',
      uses: MULTI_HOUSEHOLD,
      formula: BY_HOUSEHOLDS,
      facilityText: '6. 다가구주택, 공동주택, 업무시설중 오피스텔',
      criteriaText:
        '「주택건설기준 등에 관한 규정」 제27조제1항의 규정에 의하여 산정된 주차대수, 이 경우 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따르고 부설주차장 설치는 자주식으로 한다.',
    },
    {
      key: '제7호',
      uses: ['도시형생활주택'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '7. 도시형 생활주택(주택법시행령 제3조제1항제2호 원룸형 주택)',
      criteriaText:
        '원룸형 주택 : 전용면적 30제곱미터당 1대\n(준주거지역 또는 상업지역에서 건설하는 경우에는 전용면적 60제곱미터당 1대)와 세대당 0.7대 중 많은 대수 적용',
    },
    {
      key: '제8호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '8. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '골프장 1홀당 10대(홀의 수 x 10)\n골프연습장 1타석당 1.5대(타석의 수 x 1.5)\n옥외수영장 정원 15인당 1대 (정원/15인)\n관람장 정원 100인당 1대(정원/100인)',
    },
    {
      key: '제9호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '9. 수련시설, 공장(아파트형공장은 제외), 발전시설',
      criteriaText: '시설면적 350㎡당 1대(시설면적/350㎡)',
    },
    {
      key: '제10호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '10. 창고시설',
      criteriaText: '시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제11호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('250'),
      facilityText: '11. 기타 건축물',
      criteriaText: '시설면적 250㎡당 1대(시설면적/250㎡)',
    },
    exemption(
      '가. 제1종 근린생활시설중 변전소·양수장·정수장·대피소·공중화장실 기타 이와 유사한 시설\n나. 문화 및 집회시설중 수도원·수녀원·제실 및 사당\n다. 동물 및 식물관련시설(도축장 및 도계장을 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없는 한 「건축법시행령」 별표 1의 규정에 의한 시설물에 의하되, 다음 각목의 1에 해당하는 시설물을 건축 또는 설치하고자 하는 경우에는 부설주차장을 설치하지 아니할 수 있다.',
    ),
  ],
})
