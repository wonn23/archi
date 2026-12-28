import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  PUBLIC_NEIGHBORHOOD,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 동해시 주차장 설치 및 관리 조례 제22조제1항, 별표 5. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '강원특별자치도 동해시',
  title: '동해시 주차장 설치 및 관리 조례',
  serialNo: '2068013',
  promulgationNo: '2471',
  effectiveFrom: '2025-09-19',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2068013',
  article: '제22조제1항, 별표 5',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['단독주택'],
      exceptUses: ['다가구주택'],
      zones: ALL_MANAGEMENT_ZONES,
      belowSqm: '50',
      note: '관리지역의 50㎡ 미만 단독주택은 부설주차장을 설치하지 않을 수 있습니다(조례 제21조 단서).',
    },
    {
      uses: ['창고시설', '동물 및 식물 관련 시설'],
      zones: ALL_MANAGEMENT_ZONES,
      note: '관리지역의 축사, 농업·임업용 시설은 부설주차장을 설치하지 않을 수 있습니다(조례 제21조 단서). 해당하는 시설인지 확인해야 합니다.',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('80'),
      facilityText: '1. 위락시설',
      criteriaText: '○ 시설면적 80㎡당 1대',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: [...GENERAL_EXCLUDED, '예식장'],
      formula: perSqm('120'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원은 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '○ 시설면적 120㎡당 1대\n(예식장 80㎡당 1대)',
    },
    {
      key: '제2호-2',
      uses: ['예식장'],
      formula: perSqm('80'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원은 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '○ 시설면적 120㎡당 1대\n(예식장 80㎡당 1대)',
    },
    {
      key: '제3호',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
      excludedUses: PUBLIC_NEIGHBORHOOD,
      formula: perSqm('150'),
      facilityText:
        '3. 제1종 근린생활시설[「건축법 시행령」 별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)은 제외한다], 제2종 근린생활시설, 숙박시설',
      criteriaText: '○ 시설면적 150㎡당 1대\n(숙박시설 120㎡당 1대)',
    },
    {
      key: '제3호-2',
      uses: ['숙박시설'],
      formula: perSqm('120'),
      facilityText:
        '3. 제1종 근린생활시설[「건축법 시행령」 별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)은 제외한다], 제2종 근린생활시설, 숙박시설',
      criteriaText: '○ 시설면적 150㎡당 1대\n(숙박시설 120㎡당 1대)',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '○ 시설면적 50㎡ 초과 150㎡ 이하: 1대\n○ 시설면적 150㎡ 초과: 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수[1+{(시설면적-150㎡)/100㎡}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사는 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '○공동주택은전용면적이60제곱미터이하는세대당1대,전용면적이85제곱미터이하는세대당1.3대,전용면적이85제곱미터를초과하는경우60제곱미터당1대이상으로한다.\n○다가구주택및오피스텔은가구(호실)당1대(가구(호실)당 전용면적이50제곱미터이하인 경우 0.7대) 이상으로한다.\n○합산한 전체 주차대수에서 소수점 이하의 끝수는 이를 한 대로 본다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장: 1홀당 10대(홀의 수×10)\n○ 골프연습장: 1타석당 1대(타석의 수×1)\n○ 옥외수영장: 정원 15명당 1대(정원/15명)\n○ 관람장: 정원 100명당 1대(정원/100명)',
    },
    {
      key: '제7호',
      uses: ['수련시설', '발전시설'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '○ 시설면적 350㎡당 1대(공장 시설면적 500\n㎡당 1대)',
    },
    {
      key: '제7호-2',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('500'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '○ 시설면적 350㎡당 1대(공장 시설면적 500\n㎡당 1대)',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('300'),
      facilityText: '8. 창고시설',
      criteriaText: '○ 시설면적 300㎡당 1대',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '9. 학생용 기숙사',
      criteriaText: '○ 시설면적 400㎡당 1대',
    },
    {
      key: '제10호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('250'),
      facilityText: '10. 그 밖의 건축물',
      criteriaText: '○ 시설면적 250㎡당 1대',
    },
    {
      key: '제5-1호',
      uses: ['도시형생활주택'],
      formula: BY_HOUSEHOLDS,
      facilityText: '51. 세대구분형 공동주택, 도시형 생활주택',
      criteriaText:
        '○ 세대구분형 공동주택 및 도시형 생활주택은\n세대당 1대이상으로 한다.',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소·양수장·정수장·대피소·공중화장실, 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원·수녀원·제실(祭室) 및 사당\n다. 동물 및 식물 관련 시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없으면 「건축법 시행령」 별표 1에 따르되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축하거나 설치하려는 경우에는 부설주차장을 설치하지 않을 수 있다.',
    ),
  ],
})
