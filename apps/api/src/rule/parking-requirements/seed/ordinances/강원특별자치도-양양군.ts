import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_ROOMS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  INDUSTRIAL,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 양양군 주차장 설치 및 관리 조례 제20조제2항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '강원특별자치도 양양군',
  title: '양양군 주차장 설치 및 관리 조례',
  serialNo: '2069713',
  promulgationNo: '3095',
  effectiveFrom: '2025-09-24',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2069713',
  article: '제20조제2항, 별표 2',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [MONASTERY_CONDITION],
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
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원은 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '○ 시설면적 150㎡당 1대(시설면적/150㎡)',
    },
    {
      key: '제3호',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('150'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호 바목 및 사목은 제외한다.), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '○ 제1종, 제2종 근린생활시설 : 시설 면적 150㎡당 1대\n○ 숙박시설 : 시설면적 100㎡당 1대\n단, 관광숙박시설 및 「건축물의 분양에 관한 법률」 제3조에 따라 분양하는 생활숙박시설은 호실당 0.7대로 한다.',
    },
    {
      key: '제3호-2',
      uses: ['숙박시설'],
      excludedUses: ['관광숙박시설', '생활숙박시설'],
      formula: perSqm('100'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호 바목 및 사목은 제외한다.), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '○ 제1종, 제2종 근린생활시설 : 시설 면적 150㎡당 1대\n○ 숙박시설 : 시설면적 100㎡당 1대\n단, 관광숙박시설 및 「건축물의 분양에 관한 법률」 제3조에 따라 분양하는 생활숙박시설은 호실당 0.7대로 한다.',
    },
    {
      key: '제3호-3',
      uses: ['관광숙박시설', '생활숙박시설'],
      formula: BY_ROOMS,
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호 바목 및 사목은 제외한다.), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '○ 제1종, 제2종 근린생활시설 : 시설 면적 150㎡당 1대\n○ 숙박시설 : 시설면적 100㎡당 1대\n단, 관광숙박시설 및 「건축물의 분양에 관한 법률」 제3조에 따라 분양하는 생활숙박시설은 호실당 0.7대로 한다.',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('75', '150', '100'),
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '○ 시설면적 75㎡ 초과 150㎡ 이하: 1대\n○ 시설면적 150㎡ 초과 : 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수[1+{(시설면적-150㎡)/100㎡}]',
    },
    {
      key: '제5호',
      uses: ['도시형생활주택'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5.「주택법 시행령」제10조제1항제1호에 따른 도시형 생활주택 중 원룸형 주택',
      criteriaText:
        '○ 세대당 0.8대(세대당 전용면적이 30㎡\n미만인 경우는 0.7대)',
    },
    {
      key: '제6호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '6. 다가구주택, 공동주택(기숙사는 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '○ 다가구주택 : 가구당 1대(가구당 전용\n면적이 30㎡ 미만인 경우는 0.7대)\n○ 공동주택, 오피스텔\n-전용면적 60㎡이하 : 세대(실)당 1대\n-전용면적 60㎡초과∼85㎡이하 :\n세대(실)당 1.5대\n-전용면적 85㎡초과 : 1.5대에 85㎡를 초과하는 85㎡당 1대를 더한 대수\n[1.5+{(전용면적/세대(실)수)-85㎡}/85㎡]×세대(실)수',
    },
    {
      key: '제7호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '7. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장 : 1홀당 10대(홀의 수×10)\n○ 골프연습장 : 1타석당 1대(타석의 수×1)\n○ 옥외수영장 : 정원 15명당 1대(정원/15명)\n○ 관람장 : 정원 100명당 1대(정원/100명)',
    },
    {
      key: '제8호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '8. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '○ 시설면적 350㎡당 1대(시설면적/350㎡)',
    },
    {
      key: '제9호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '9. 창고시설',
      criteriaText: '○ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제10호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '10. 학생용기숙사',
      criteriaText: '○ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제11호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('300'),
      facilityText: '11. 그 밖의 건축물',
      criteriaText: '○ 시설면적 300㎡당 1대(시설면적/300㎡)',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소ㆍ양수장ㆍ정수장ㆍ대피소ㆍ공중화장실, 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원ㆍ수녀원ㆍ제실(祭室) 및 사당\n다. 동물 및 식물 관련 시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없으면 「건축법 시행령」 별표 1에 따르되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축하거나 설치하려는 경우에는 부설주차장을 설치하지 않을 수 있다.',
    ),
  ],
})
