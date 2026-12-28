import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_USES,
  INDUSTRIAL,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 오산시 주차장 조례 제21조제1항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 오산시',
  title: '오산시 주차장 조례',
  serialNo: '2127813',
  promulgationNo: '2363',
  effectiveFrom: '2026-05-06',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2127813',
  article: '제21조제1항, 별표 2',
  managementZones: [],
  reviewConditions: [
    {
      uses: ['다중주택', '다중생활시설', '생활숙박시설'],
      note: '면적 기준으로 호실당 0.7대에 미달하면 호실당 0.7대 이상으로 합니다. 호실 수를 확인해야 합니다.',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('70'),
      facilityText: '1. 위락시설',
      criteriaText: '○ 시설면적 70제곱미터당 1대',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: [...SEATED, '정신병원', '요양병원', '격리병원', '오피스텔'],
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원을 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장을 제외한다), 업무시설(오피스텔을 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '○ 시설면적 100제곱미터당 1대',
    },
    {
      key: '제3호',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설', '숙박시설', '기숙사'],
      excludedUses: [
        ...ALL_PUBLIC_NEIGHBORHOOD,
        '다중생활시설',
        '생활숙박시설',
      ],
      formula: perSqm('135'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목을 제외한다), 제2종 근린생활시설(고시원을 제외한다), 숙박시설(생활숙박시설 및 다중생활시설을 제외한다), 공동주택 중 기숙사',
      criteriaText: '○ 시설면적 135제곱미터당 1대',
    },
    {
      key: '제3호의2',
      uses: ['다중주택', '다중생활시설', '생활숙박시설'],
      formula: perSqm('100'),
      facilityText:
        '3의2. 단독주택 중 다중주택, 제2종 근린생활시설 중 다중생활시설(고시원), 숙박시설(생활숙박시설 및 다중생활시설)',
      criteriaText:
        '○ 시설면적 100제곱미터당 1대로 계산하되, 호실당 주차대수가 0.7대 미만인 경우에는 호실당 0.7대 이상',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택', '다중주택'],
      formula: detachedHouse('50', '135', '100'),
      facilityText: '4. 단독주택(다가구주택 및 다중주택을 제외한다)',
      criteriaText:
        '○ 시설면적 50제곱미터 초과 135제곱미터 이하의 경우에는 1대\n○ 시설면적 135제곱미터 초과의 경우에는 1대에 135제곱미터를 초과하는 100제곱미터당 1대를 더한 대수',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText: '5. 다가구주택, 공동주택(기숙사를 제외한다), 오피스텔',
      criteriaText:
        '○「주택건설기준 등에 관한 규정」제27조 제1항에 따라 산정된 주차대수로 하되, 세대․가구․호실당 주차대수가 1대 이상이 되도록 한다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골 프 장: 1홀당 10대\n○ 골프연습장: 1타석당 1대\n○ 옥외수영장: 정원 15인당 1대\n○ 관 람 장: 정원 100인당 1대',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('250'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '○ 시설면적 250제곱미터당 1대',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('300'),
      facilityText: '8. 창고시설',
      criteriaText: '○ 시설면적 300제곱미터당 1대',
    },
    {
      key: '제9호',
      uses: ['도시형생활주택'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '9. 도시형 생활주택 (단지형 연립주택 또는 단지형 다세대주택 중 「주택법 시행령」 제10조제1항제2호 단서 또는 같은 항 제3호 단서에 따라 주택으로 쓰는 층수를 5개층까지 건축하는 경우는 제외한다)',
      criteriaText:
        '○「주택건설기준 등에 관한 규정」제27조에 따라 산정된 주차대수로 한다.\n○ 다만, 세대당 전용면적이 30제곱미터 이상 60제곱미터 이하인 경우에는 세대당 주차대수 0.9대(세대당 전용면적이 30제곱미터 미만인 경우 0.7대) 이상으로 하며, 산정된 주차대수 소수점 이하의 끝수는 이를 한 대로 본다.',
    },
    {
      key: '제10호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '10. 그 밖의 건축물',
      criteriaText: '○ 시설면적 200제곱미터당 1대',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소ㆍ양수장ㆍ정수장ㆍ대피소ㆍ공중화장실, 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원ㆍ수녀원ㆍ제실 및 사당\n다. 동물 및 식물관련시설(도축장 및 도계장을 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없는 한「건축법 시행령」별표 1에 따른 시설물에 따르되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축 또는 설치하고자 하는 경우에는 부설주차장을 설치하지 아니할 수 있다.',
    ),
  ],
})
