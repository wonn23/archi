import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'

/** 주차장법 시행령 별표 1(전국 공통). 2026-12-23 법제처 원문(2026.8.28. 시행본)과 대조했다. 그 전 시행본은 확인하지 않았으므로 기준일이 더 앞이면 규칙 없음이 된다. */
export default defineParkingStandard({
  authorityLevel: '시행령',
  jurisdiction: '전국',
  title: '주차장법 시행령',
  serialNo: '288729',
  promulgationNo: '36623',
  effectiveFrom: '2026-08-28',
  sourceUrl:
    'https://www.law.go.kr/법령/주차장법%20시행령/(20260828,36623,20260825)',
  article: '제6조제1항, 별표 1',
  managementZones: [],
  reviewConditions: [
    {
      uses: ['수도원', '수녀원', '제실', '사당'],
      belowSqm: '500',
      note: '별표는 종교시설 중 수도원·수녀원·제실·사당을 면제합니다. 500㎡ 미만이면 제2종 근린생활시설이라 면제되는지 확인해야 합니다.',
    },
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: {
        kind: '면적구간',
        bands: [
          {
            overSqm: '0',
            baseSpaces: '0',
            sqmPerSpace: '100',
          },
        ],
      },
      facilityText: '1. 위락시설',
      criteriaText: '○ 시설면적 100㎡당 1대(시설면적/100㎡)',
    },
    {
      key: '제2호',
      uses: [
        '문화 및 집회시설',
        '종교시설',
        '판매시설',
        '운수시설',
        '의료시설',
        '운동시설',
        '업무시설',
        '방송통신시설 방송국',
        '장례시설',
      ],
      excludedUses: [
        '관람장',
        '정신병원',
        '요양병원',
        '격리병원',
        '골프장',
        '골프연습장',
        '옥외수영장',
        '외국공관',
        '오피스텔',
      ],
      formula: {
        kind: '면적구간',
        bands: [
          {
            overSqm: '0',
            baseSpaces: '0',
            sqmPerSpace: '150',
          },
        ],
      },
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원·요양병원 및 격리병원은 제외한다), 운동시설(골프장·골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '○ 시설면적 150㎡당 1대(시설면적/150㎡)',
    },
    {
      key: '제3호',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설', '숙박시설'],
      excludedUses: [
        '제1종 근린생활시설 바목',
        '마을회관',
        '마을공동작업소',
        '마을공동구판장',
      ],
      formula: {
        kind: '면적구간',
        bands: [
          {
            overSqm: '0',
            baseSpaces: '0',
            sqmPerSpace: '200',
          },
        ],
      },
      facilityText:
        '3. 제1종 근린생활시설[「건축법 시행령」 별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)은 제외한다], 제2종 근린생활시설, 숙박시설',
      criteriaText: '○ 시설면적 200㎡당 1대(시설면적/200㎡)',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: {
        kind: '면적구간',
        bands: [
          {
            overSqm: '50',
            baseSpaces: '1',
            sqmPerSpace: null,
          },
          {
            overSqm: '150',
            baseSpaces: '1',
            sqmPerSpace: '100',
          },
        ],
      },
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '○ 시설면적 50㎡ 초과 150㎡ 이하: 1대\n○ 시설면적 150㎡ 초과: 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수[1+{(시설면적-150㎡)/100㎡}]',
    },
    {
      key: '제5호',
      uses: ['다가구주택', '공동주택', '오피스텔'],
      excludedUses: ['기숙사'],
      formula: {
        kind: '별도기준',
        note: '세대수와 세대별 전용면적이 있어야 대수를 정할 수 있습니다. 시설면적만으로는 산출하지 않습니다.',
      },
      facilityText:
        '5. 다가구주택, 공동주택(기숙사는 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '○ 「주택건설기준 등에 관한 규정」 제27조제1항에 따라 산정된 주차대수(도시형 생활주택의 경우에는 같은 조 제2항에 따라 설치한 것으로 인정되는 주차단위구획 수를 반영하여 산정한 주차대수를 말한다). 이 경우 다가구주택 및 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따른다.',
    },
    {
      key: '제6호',
      uses: ['골프장', '골프연습장', '옥외수영장', '관람장'],
      formula: {
        kind: '별도기준',
        note: '홀·타석·정원 수가 있어야 대수를 정할 수 있습니다. 시설면적만으로는 산출하지 않습니다.',
      },
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장: 1홀당 10대(홀의 수×10)\n○ 골프연습장: 1타석당 1대(타석의 수×1)\n○ 옥외수영장: 정원 15명당 1대(정원/15명)\n○ 관람장: 정원 100명당 1대(정원/100명)',
    },
    {
      key: '제7호',
      uses: ['수련시설', '공장', '발전시설'],
      excludedUses: ['지식산업센터'],
      formula: {
        kind: '면적구간',
        bands: [
          {
            overSqm: '0',
            baseSpaces: '0',
            sqmPerSpace: '350',
          },
        ],
      },
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '○ 시설면적 350㎡당 1대(시설면적/350㎡)',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: {
        kind: '면적구간',
        bands: [
          {
            overSqm: '0',
            baseSpaces: '0',
            sqmPerSpace: '400',
          },
        ],
      },
      facilityText: '8. 창고시설',
      criteriaText: '○ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: {
        kind: '면적구간',
        bands: [
          {
            overSqm: '0',
            baseSpaces: '0',
            sqmPerSpace: '400',
          },
        ],
      },
      facilityText: '9. 학생용 기숙사',
      criteriaText: '○ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제10호',
      uses: ['데이터센터'],
      formula: {
        kind: '면적구간',
        bands: [
          {
            overSqm: '0',
            baseSpaces: '0',
            sqmPerSpace: '400',
          },
        ],
      },
      facilityText: '10. 방송통신시설 중 데이터센터',
      criteriaText: '○ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제11호',
      uses: ['그 밖의 건축물'],
      formula: {
        kind: '면적구간',
        bands: [
          {
            overSqm: '0',
            baseSpaces: '0',
            sqmPerSpace: '300',
          },
        ],
      },
      facilityText: '11. 그 밖의 건축물',
      criteriaText: '○ 시설면적 300㎡당 1대(시설면적/300㎡)',
    },
    {
      key: '비고 제1호',
      uses: [
        '변전소',
        '양수장',
        '정수장',
        '대피소',
        '공중화장실',
        '수도원',
        '수녀원',
        '제실',
        '사당',
        '동물 및 식물 관련 시설',
      ],
      excludedUses: ['도축장', '도계장'],
      formula: {
        kind: '면제',
      },
      facilityText:
        '가. 제1종 근린생활시설 중 변전소·양수장·정수장·대피소·공중화장실, 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원·수녀원·제실(祭室) 및 사당\n다. 동물 및 식물 관련 시설(도축장 및 도계장은 제외한다)',
      criteriaText:
        '1. 시설물의 종류는 다른 법령에 특별한 규정이 없으면 「건축법 시행령」 별표 1에 따르되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축하거나 설치하려는 경우에는 부설주차장을 설치하지 않을 수 있다.',
    },
  ],
})
