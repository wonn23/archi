import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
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

/** 강릉시 주차장 설치 및 관리 조례 제12조제2항, 별표 6. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '강원특별자치도 강릉시',
  title: '강릉시 주차장 설치 및 관리 조례',
  serialNo: '1969911',
  promulgationNo: '1794',
  effectiveFrom: '2024-09-25',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1969911',
  article: '제12조제2항, 별표 6',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['창고시설'],
      note: '농업·어업·축산업·임업용 창고은 부설주차장을 설치하지 않을 수 있습니다(조례 제12조제2항 단서). 해당하는 시설인지 확인해야 합니다.',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('100'),
      facilityText: '1. 위락시설',
      criteriaText: '○시설면적 100㎡당 1대(시설면적/100㎡)',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: [...GENERAL_EXCLUDED, '예식장'],
      formula: perSqm('130'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원, 요양병원, 격리병원을 제외한다), 운동시설(골프장․ 골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText:
        '○시설면적 130㎡당 1대(시설면적/130㎡)\n다만, 예식장은 100㎡당 1대',
    },
    {
      key: '제2호-2',
      uses: ['예식장'],
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원, 요양병원, 격리병원을 제외한다), 운동시설(골프장․ 골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText:
        '○시설면적 130㎡당 1대(시설면적/130㎡)\n다만, 예식장은 100㎡당 1대',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: [...ALL_PUBLIC_NEIGHBORHOOD, '생활숙박시설'],
      formula: perSqm('134'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」별표 1 제3호바목 및 사목은 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '○시설면적 134㎡당 1대(시설면적/134㎡)\n단, 생활숙박시설의 경우 호실 당 1대로 한다.',
    },
    {
      key: '제3호-2',
      uses: ['생활숙박시설'],
      formula: BY_ROOMS,
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」별표 1 제3호바목 및 사목은 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '○시설면적 134㎡당 1대(시설면적/134㎡)\n단, 생활숙박시설의 경우 호실 당 1대로 한다.',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '○시설면적 50㎡ 초과 150㎡ 이하 : 1대\n○시설면적 150㎡ 초과 :\n1대에 150㎡를 초과하는 100㎡당\n1대를 더한 대수\n〔1+{시설면적－150㎡)/100㎡}〕',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사는 제외한다), 업무시설 중 오피스텔, 도시형 생활주택 중 원룸형 주택',
      criteriaText:
        '○ 다가구주택, 다세대주택, 연립주택은 「주택건설기준 등에 관한 규정」제27조 제1항에 따라 산정된 주차대수,\n업무시설 중 오피스텔은 호실당 1대 이상,\n이 경우 다가구주택의 전용면적은 공동주택의 전용면적 산정방법을 따른다.\n○ 아파트 중 전용면적이 50제곱미터 이하는 세대당 1대, 전용면적이 60제곱미터 이하는 세대당 1.3대, 전용면적이 85제곱미터 이하는 세대당 1.4대, 전용면적이 85제곱미터를 초과하는 경우 60제곱미터당 1대(전용면적/60㎡)이상으로 한다.\n○ 주택법 시행령 제10조 제1항 제1호에 따른 도시형 생활주택 중 원룸형 주택은 세대당 0.9대(세대당 전용면적이 30제곱미터 미만인 경우에는 0.7대) 이상으로 하며, 산정된 주차대수 소수점 이하의 끝수는 이를 1대로 본다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장 : 1홀당 10대(홀의 수×10)\n○ 골프연습장 : 1타석당 1대(타석의 수×1)\n○ 옥외수영장 : 정원 15명당 1대(정원/15명)\n○ 관람장 : 정원 100명당 1대(정원/100명)',
    },
    {
      key: '제7호',
      uses: ['수련시설', '발전시설'],
      formula: perSqm('350'),
      facilityText: '7. 수련시설, 발전시설',
      criteriaText: '○ 시설면적 350㎡당 1대(시설면적/350㎡)',
    },
    {
      key: '제8호',
      uses: ['공장', '창고시설'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('400'),
      facilityText: '8. 공장(아파트형은 제외한다), 창고시설',
      criteriaText: '○ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '9. 학생용 기숙사',
      criteriaText: '○ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제10호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('300'),
      facilityText: '10. 그 밖의 건축물',
      criteriaText: '○ 시설면적 300㎡당 1대(시설면적/300㎡)',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소·양수장·정수장·대피소·공중화장실, 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원·수녀원·제실(祭室) 및 사당\n다. 동물 및 식물 관련 시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없으면 「건축법 시행령」 별표 1에 따르되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축하거나 설치하려는 경우에는 부설주차장을 설치하지 않을 수 있다.',
    ),
  ],
})
