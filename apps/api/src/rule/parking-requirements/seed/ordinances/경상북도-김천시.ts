import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'

/** 김천시 주차장 설치 및 관리 조례 제17조제1항, 별표 6. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경상북도 김천시',
  title: '김천시 주차장 설치 및 관리 조례',
  serialNo: '1985395',
  promulgationNo: '1596',
  effectiveFrom: '2024-11-14',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1985395',
  article: '제17조제1항, 별표 6',
  managementZones: ['계획관리지역'],
  reviewConditions: [
    {
      uses: ['수도원', '수녀원', '제실', '사당'],
      belowSqm: '500',
      note: '별표는 종교시설 중 수도원·수녀원·제실·사당을 면제합니다. 500㎡ 미만이면 제2종 근린생활시설이라 면제되는지 확인해야 합니다.',
    },
    {
      uses: ['요양병원'],
      note: "조례 별표는 의료시설에서 빼는 시설을 '요양병원'이 아니라 '요양소'로 적었습니다. 요양병원을 '그 밖의 건축물'로 볼지 확인해야 합니다.",
    },
    {
      uses: ['단독주택'],
      exceptUses: ['다가구주택'],
      zones: ['계획관리지역'],
      note: '계획관리지역의 단독주택(다가구주택 제외)은 설치대상에서 빠집니다(조례 제17조제2항 단서).',
    },
    {
      uses: ['창고시설'],
      zones: ['계획관리지역'],
      belowSqm: '1000',
      note: '계획관리지역의 시설면적 1,000㎡ 미만 창고시설은 설치대상에서 빠집니다(조례 제17조제2항 단서).',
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
          {
            overSqm: '1000',
            baseSpaces: '1000/100',
            sqmPerSpace: '70',
          },
        ],
      },
      facilityText: '1. 위락시설',
      criteriaText:
        '○시설면적 100㎡당 1대(시설면적/100㎡)\n○다만, 시설면적이 1,000㎡이상의 건축물은 1,000㎡까지는 시설면적 100㎡당 1대 1,000㎡초과는 시설면적 70㎡당 1대',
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
          {
            overSqm: '2000',
            baseSpaces: '2000/150',
            sqmPerSpace: '100',
          },
        ],
      },
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원·요양소 및 격리병원은 제외한다), 운동시설(골프장·골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText:
        '○시설면적 150㎡당 1대(시설면적/150㎡)\n○다만, 시설면적이 2,000㎡이상의 건축물은 2,000㎡까지는 시설면적 150㎡당 1대 2,000㎡초과는 시설면적 100㎡당 1대',
    },
    {
      key: '제3호',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설', '숙박시설'],
      excludedUses: [
        '제1종 근린생활시설 바목',
        '마을회관',
        '마을공동작업소',
        '마을공동구판장',
        '공중화장실',
        '대피소',
        '지역아동센터',
      ],
      formula: {
        kind: '면적구간',
        bands: [
          {
            overSqm: '0',
            baseSpaces: '0',
            sqmPerSpace: '200',
          },
          {
            overSqm: '2000',
            baseSpaces: '2000/200',
            sqmPerSpace: '140',
          },
        ],
      },
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목은 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '○시설면적 200㎡당 1대(시설면적/200㎡)\n○다만, 시설면적이 2,000㎡이상의 건축물은 2,000㎡까지는 시설면적 200㎡당 1대 2,000㎡초과는 시설면적 140㎡당 1대',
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
        '○시설면적 50㎡ 초과 150㎡ 이하 : 1대\n○시설면적 150㎡ 초과 : 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수[1+{(시설면적-150㎡)/100㎡}]',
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
        '○ 「주택건설기준 등에 관한 규정」 제27조제1항에 따라 산정된 주차대수. 이 경우 다가구주택 및 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따른다.',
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
        '○골프장 : 1홀당 10대(홀의 수×10)\n○골프연습장 : 1타석당 1대(타석의 수×1)\n○옥외수영장 : 정원 15명당 1대(정원/15명)\n○관람장 : 정원 100명당 1대(정원/100명)',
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
      criteriaText: '○시설면적 350㎡당 1대(시설면적/350㎡)',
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
      criteriaText: '○시설면적 400㎡당 1대(시설면적/400㎡)',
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
      facilityText: '9. 학생용기숙사',
      criteriaText: '○시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제10호',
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
      facilityText: '10. 그 밖의 건축물',
      criteriaText: '○시설면적 300㎡당 1대(시설면적/300㎡)',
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
        '가. 제1종 근린생활시설 중 변전소·양수장·정수장·대피소·공중화장실, 그 밖의 이와 유사한 시설\n나. 종교시설 중 수도원·수녀원·제실 및 사당\n다. 동물 및 식물관련시설(도축장 및 도계장은 제외한다)',
      criteriaText:
        '1. 시설물의 종류는 다른 법령에 특별한 규정이 없는 한 「건축법 시행령」 별표 1에 따른 시설물에 의하되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축 또는 설치하려는 경우에는 부설주차장을 설치하지 아니할 수 있다.',
    },
  ],
})
