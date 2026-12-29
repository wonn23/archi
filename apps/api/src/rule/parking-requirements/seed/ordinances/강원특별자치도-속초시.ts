import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_ROOMS,
  BY_SEATS,
  MONASTERY_CONDITION,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
  perSqmFrom,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 속초시 주차장 설치 및 관리 조례 제12조제1항, 별표 7. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '강원특별자치도 속초시',
  title: '속초시 주차장 설치 및 관리 조례',
  serialNo: '2094535',
  promulgationNo: '3223',
  effectiveFrom: '2025-12-19',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2094535',
  article: '제12조제1항, 별표 7',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['창고시설', '동물 및 식물 관련 시설'],
      zones: ALL_MANAGEMENT_ZONES,
      note: '관리지역의 농어업과 직접 관련된 시설은 부설주차장을 설치하지 않을 수 있습니다(조례 제12조제2항 단서). 해당하는 시설인지 확인해야 합니다.',
    },
    {
      uses: ['종교집회장', '공연장'],
      belowSqm: '500',
      note: '제2종 근린생활시설인 종교집회장·공연장·소극장은 시설면적 100㎡당 1대입니다(별표 7 제3호 단서).',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('100'),
      facilityText: '1. 위락시설',
      criteriaText: '○ 시설면적 100㎡당 1대',
    },
    {
      key: '제2호',
      uses: [
        '종교시설',
        '운수시설',
        '운동시설',
        '업무시설',
        '방송통신시설 방송국',
        '장례시설',
      ],
      excludedUses: [
        '골프장',
        '골프연습장',
        '옥외수영장',
        '외국공관',
        '오피스텔',
      ],
      formula: perSqm('150'),
      facilityText:
        '2. 문화 및 집회시설 (관람장은 제외한다), 종교시설,판매시설, 운수시설, 의료시설 (정신병원, 요양병원 및 격리병원은 제외한다), 운동시설(골프장․골프 연습장 및 옥외수영장을 제외한다), 업무시설 (외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText:
        '○ 시설면적 150㎡당 1대\n단, 문화 및 집회시설(관람장 제외), 판매시설,\n의료시설(정신병원, 요양병원, 격리병원 제외)\n: 시설면적 75㎡당 1대',
    },
    {
      key: '제2호-2',
      uses: ['문화 및 집회시설', '판매시설', '의료시설'],
      excludedUses: ['관람장', '정신병원', '요양병원', '격리병원'],
      formula: perSqm('75'),
      facilityText:
        '2. 문화 및 집회시설 (관람장은 제외한다), 종교시설,판매시설, 운수시설, 의료시설 (정신병원, 요양병원 및 격리병원은 제외한다), 운동시설(골프장․골프 연습장 및 옥외수영장을 제외한다), 업무시설 (외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText:
        '○ 시설면적 150㎡당 1대\n단, 문화 및 집회시설(관람장 제외), 판매시설,\n의료시설(정신병원, 요양병원, 격리병원 제외)\n: 시설면적 75㎡당 1대',
    },
    {
      key: '제3호',
      uses: ['제1종 근린생활시설'],
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqmFrom('150', '3000', '100'),
      facilityText:
        '3. 제1종 근린생활시설 (｢건축법 시행령｣ 별표 1 제3호 바목 및 사목은 제외한다), 제2종 근린 생활시설, 숙박시설',
      criteriaText:
        '○ 제1종 근린생활시설\n- 연면적 3,000㎡미만 : 시설면적 150㎡당 1대\n- 연면적 3,000㎡이상 : 시설면적 100㎡당 1대\n○ 제2종 근린생활시설 : 시설면적 150㎡당 1대\n단, 종교집회장, 공연장, 소극장은 시설면적\n100㎡당 1대\n○ 숙박시설 : 시설면적 100㎡당 1대\n단, 생활숙박시설의 경우 호실 당 1대로 한다.',
    },
    {
      key: '제3호-2',
      uses: ['제2종 근린생활시설'],
      formula: perSqm('150'),
      facilityText:
        '3. 제1종 근린생활시설 (｢건축법 시행령｣ 별표 1 제3호 바목 및 사목은 제외한다), 제2종 근린 생활시설, 숙박시설',
      criteriaText:
        '○ 제1종 근린생활시설\n- 연면적 3,000㎡미만 : 시설면적 150㎡당 1대\n- 연면적 3,000㎡이상 : 시설면적 100㎡당 1대\n○ 제2종 근린생활시설 : 시설면적 150㎡당 1대\n단, 종교집회장, 공연장, 소극장은 시설면적\n100㎡당 1대\n○ 숙박시설 : 시설면적 100㎡당 1대\n단, 생활숙박시설의 경우 호실 당 1대로 한다.',
    },
    {
      key: '제3호-3',
      uses: ['숙박시설'],
      excludedUses: ['생활숙박시설'],
      formula: perSqm('100'),
      facilityText:
        '3. 제1종 근린생활시설 (｢건축법 시행령｣ 별표 1 제3호 바목 및 사목은 제외한다), 제2종 근린 생활시설, 숙박시설',
      criteriaText:
        '○ 제1종 근린생활시설\n- 연면적 3,000㎡미만 : 시설면적 150㎡당 1대\n- 연면적 3,000㎡이상 : 시설면적 100㎡당 1대\n○ 제2종 근린생활시설 : 시설면적 150㎡당 1대\n단, 종교집회장, 공연장, 소극장은 시설면적\n100㎡당 1대\n○ 숙박시설 : 시설면적 100㎡당 1대\n단, 생활숙박시설의 경우 호실 당 1대로 한다.',
    },
    {
      key: '제3호-4',
      uses: ['생활숙박시설'],
      formula: BY_ROOMS,
      facilityText:
        '3. 제1종 근린생활시설 (｢건축법 시행령｣ 별표 1 제3호 바목 및 사목은 제외한다), 제2종 근린 생활시설, 숙박시설',
      criteriaText:
        '○ 제1종 근린생활시설\n- 연면적 3,000㎡미만 : 시설면적 150㎡당 1대\n- 연면적 3,000㎡이상 : 시설면적 100㎡당 1대\n○ 제2종 근린생활시설 : 시설면적 150㎡당 1대\n단, 종교집회장, 공연장, 소극장은 시설면적\n100㎡당 1대\n○ 숙박시설 : 시설면적 100㎡당 1대\n단, 생활숙박시설의 경우 호실 당 1대로 한다.',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '○ 시설면적 50㎡ 초과 150㎡ 이하 : 1대\n○ 시설면적 150㎡ 초과 : 1대에 150㎡를 초과하는\n100㎡당 1대를 더한 개수',
    },
    {
      key: '제5호',
      uses: ['공동주택'],
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText: '5. 공동주택(기숙사는 제외 한다)',
      criteriaText:
        '○ 공동주택\n- 전용면적 60㎡ 이하: 세대당 1.5대 이상\n- 전용면적 60㎡ 초과 85㎡ 이하: 세대당 1.7대 이상\n- 전용면적 85㎡ 초과: 세대 전용면적 50㎡당 1대 이상\n○ 도시형생활주택 중 원룸형 주택: 세대당 1대(세대당 전용면적이 30㎡ 미만인 경우에는 0.8대) 이상',
    },
    {
      key: '제6호',
      uses: ['오피스텔', '다가구주택'],
      formula: BY_HOUSEHOLDS,
      facilityText: '6. 다가구주택, 업무시설 중 오피스텔',
      criteriaText:
        '○ 「주택건설기준 등에 관한 규정」제27조제1항에 따라 산정된 주차대수. 이 경우 다가구주택 및 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따르되, 세대당 주차대수가 1대 이상이어야 한다.',
    },
    {
      key: '제7호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '7. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장 : 1홀당 10대\n○ 골프연습장 : 1타석당 1대\n○ 옥외수영장 : 정원 15명당 1대\n○ 관람장 : 정원 100명당 1대',
    },
    {
      key: '제8호',
      uses: ['수련시설', '발전시설'],
      formula: perSqm('300'),
      facilityText: '8. 수련시설, 공장 (아파트형은 제외한다), 발전시설',
      criteriaText:
        '○ 수련시설 및 발전시설 300㎡당 1대\n○ 공장시설 350㎡당 1대',
    },
    {
      key: '제8호-2',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '8. 수련시설, 공장 (아파트형은 제외한다), 발전시설',
      criteriaText:
        '○ 수련시설 및 발전시설 300㎡당 1대\n○ 공장시설 350㎡당 1대',
    },
    {
      key: '제9호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '9. 창고시설',
      criteriaText: '○ 시설면적 400㎡당 1대',
    },
    {
      key: '제10호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('300'),
      facilityText: '10. 그 밖의 건축물',
      criteriaText: '○시설면적 300㎡당 1대',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소ㆍ양수장ㆍ정수장ㆍ대피소ㆍ공중화장실, 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원·수녀원·제실(祭室) 및 사당\n다. 동물 및 식물 관련 시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없으면 ｢건축법 시행령｣ 별표 1에 따르되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축하거나 설치하려는 경우에는 부설주차장을 설치하지 않을 수 있다.',
    ),
  ],
})
