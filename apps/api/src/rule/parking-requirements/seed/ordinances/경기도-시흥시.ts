import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_ROOMS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  INDUSTRIAL,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 시흥시 주차장 설치 및 관리 조례 제15조제1항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 시흥시',
  title: '시흥시 주차장 설치 및 관리 조례',
  serialNo: '2128143',
  promulgationNo: '2621',
  effectiveFrom: '2026-05-07',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2128143',
  article: '제15조제1항, 별표 2',
  managementZones: [],
  reviewConditions: [MONASTERY_CONDITION],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('67'),
      facilityText: '1. 위락시설',
      criteriaText: '시설면적 67㎡당 1대(시설면적/67㎡)',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원은 제외 한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신 시설 중 방송국, 장례식장',
      criteriaText: '시설면적 100㎡당 1대(시설면적/100㎡)',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: [...ALL_PUBLIC_NEIGHBORHOOD, '생활숙박시설'],
      formula: perSqm('134'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법시행령」 별표 1 제3호 바목 및 사목은 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '시설면적 134㎡당 1대(시설면적/134㎡)\n다만, 생활숙박시설은 호실당 1대로 한다.',
    },
    {
      key: '제3호-2',
      uses: ['생활숙박시설'],
      formula: BY_ROOMS,
      facilityText:
        '3. 제1종 근린생활시설(「건축법시행령」 별표 1 제3호 바목 및 사목은 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '시설면적 134㎡당 1대(시설면적/134㎡)\n다만, 생활숙박시설은 호실당 1대로 한다.',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '100', '75'),
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '시설면적 50㎡ 이상 100㎡ 이하 : 1대\n시설면적 100㎡ 초과인 경우 : 1대에 100㎡를 초과하는 75㎡당 1대를 더한 대수[1+{(시설면적-100㎡)/75㎡}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사는 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '1. 전용면적 합계를 기준으로 다음에서 정하는 바와 같이하되, 소수점 이하의 끝수는 이를 1대로 보며, 오피스텔의 전용면적은 공동주택의 산정방법에 따르되, 가구ㆍ세대ㆍ호실당 주차대수가 1대 미만인 경우에는 가구ㆍ세대ㆍ호실당 1대 이상으로 한다.\n전용면적 85㎡ 이하인 경우에는 68㎡당 1대\n전용면적 85㎡ 초과인 경우에는 56㎡당 1대\n2. 「주택법 시행령」제10조제1항제1호에 따른 소형 주택은 「시흥시 주택 조례」에 따른다.\n3. 제1호 및 제2호에 따라 설치하는 도시형생활주택의 주차단위구획 총수 중 승용차공동이용 지원을 위한 용도가 아닌 주차단위구획을 다음 각 목에서 정한 비율 이상 설치해야 한다.\n가. 준주거지역 또는 상업지역의 경우 :\n주차단위구획 총수의 100분의 40\n나. 가목 외의 도시지역인 경우 :\n주차단위구획 총수의 100분의 70',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '골프장 : 0.07홀당 1대(홀의 수/0.07)\n골프연습장 : 0.7타석당 1대(타석의 수/0.7)\n옥외수영장 : 정원 10명당 1대(정원/10명)\n관람장 : 정원 67명당 1대(정원/67명)',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('234'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '시설면적 234㎡당 1대(시설면적/234㎡)',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('267'),
      facilityText: '8. 창고시설',
      criteriaText: '시설면적 267㎡당 1대(시설면적/267㎡)',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '9. 학생용 기숙사',
      criteriaText: '시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제10호',
      uses: ['데이터센터'],
      formula: perSqm('400'),
      facilityText: '10. 방송통신시설 중 데이터센터',
      criteriaText: '시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제11호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '11. 그 밖의 건축물',
      criteriaText: '시설면적 200㎡당 1대(시설면적/200㎡)',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소ㆍ양수장ㆍ정수장ㆍ대피소ㆍ공중화장실, 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원ㆍ수녀원ㆍ제실 및 사당\n다. 동물 및 식물관련시설(도축장 및 도계장을 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없는 한 「건축법 시행령」 별표 1에 따른 시설물에 따르되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축 또는 설치하려는 경우에는 부설주차장을 설치하지 아니할 수 있다.',
    ),
  ],
})
