import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  INDUSTRIAL,
  MONASTERY_CONDITION,
  NEIGHBORHOOD_AND_LODGING,
  PUBLIC_NEIGHBORHOOD,
  SEATED,
  byBands,
  exemption,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 안동시 주차장 조례 제14조제2항, 별표 6. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경상북도 안동시',
  title: '안동시 주차장 조례',
  serialNo: '2051383',
  promulgationNo: '2252',
  effectiveFrom: '2025-07-04',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2051383',
  article: '제14조제2항, 별표 6',
  managementZones: [],
  reviewConditions: [MONASTERY_CONDITION],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('80'),
      facilityText: '1. 위락시설',
      criteriaText: '○ 시설면적 80㎡당 1대(시설면적/80㎡)',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('120'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원은 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '○ 시설면적 120㎡당 1대(시설면적/120㎡)',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: PUBLIC_NEIGHBORHOOD,
      formula: perSqm('160'),
      facilityText:
        '3. 제1종 근린생활시설[「건축법 시행령」 별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)은 제외한다], 제2종 근린생활시설, 숙박시설',
      criteriaText: '○ 시설면적 160㎡당 1대(시설면적/160㎡)',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: byBands(
        {overSqm: '50', baseSpaces: '1', sqmPerSpace: null},
        {overSqm: '100', baseSpaces: '2', sqmPerSpace: null},
        {overSqm: '150', baseSpaces: '2', sqmPerSpace: '100'},
      ),
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '○ 시설면적 50㎡ 초과 100㎡ 이하: 1대\n○ 시설면적 100㎡ 초과 150㎡ 이하: 2대\n○ 시설면적 150㎡ 초과: 2대에 150㎡를 초과하는 100㎡당 1대를 더한 대수[2+{(시설면적-150㎡)/100㎡}]',
    },
    {
      key: '제5호',
      uses: ['오피스텔', '공동주택'],
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 공동주택(기숙사는 제외한다), 업무시설 중 오피스텔(이 경우 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따른다.)',
      criteriaText:
        '○ 세대당 전용면적 60㎡ 이하: 세대당 1대\n○ 세대당 전용면적 60㎡ 초과 85㎡ 이하: 세대당 1.2대\n○ 세대당 전용면적 85㎡ 초과 110㎡ 이하: 세대당 1.5대\n○ 세대당 전용면적 110㎡ 초과:「주택건설기준 등에 관한 규정」 제27조제1항에 따라 산정된 주차대수',
    },
    {
      key: '제6호',
      uses: ['다가구주택'],
      formula: BY_HOUSEHOLDS,
      facilityText: '6. 다가구주택',
      criteriaText: '○ 세대당 1대',
    },
    {
      key: '제7호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '7. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장: 1홀당 10대(홀의 수×10)\n○ 골프연습장: 1타석당 1대(타석의 수×1)\n○ 옥외수영장: 정원 15명당 1대(정원/15명)\n○ 관람장: 정원 100명당 1대(정원/100명)',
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
      facilityText: '10. 학생용 기숙사',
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
