import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'

/** 부산광역시 주차장 설치 및 관리 조례 제14조, 별표 7. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '부산광역시',
  title: '부산광역시 주차장 설치 및 관리 조례',
  serialNo: '2120413',
  promulgationNo: '7913',
  effectiveFrom: '2026-04-08',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2120413',
  article: '제14조, 별표 7',
  managementZones: [],
  reviewConditions: [
    {
      uses: ['수도원', '수녀원', '제실', '사당'],
      belowSqm: '500',
      note: '별표는 종교시설 중 수도원·수녀원·제실·사당을 면제합니다. 500㎡ 미만이면 제2종 근린생활시설이라 면제되는지 확인해야 합니다.',
    },
    {
      exceptUses: ['단독주택', '공동주택', '오피스텔'],
      addressPrefixes: [
        '부산광역시 중구 중앙동',
        '부산광역시 중구 동광동',
        '부산광역시 중구 부평동',
        '부산광역시 중구 광복동',
        '부산광역시 중구 남포동',
      ],
      zones: ['중심상업지역', '일반상업지역', '근린상업지역', '유통상업지역'],
      belowSqm: '3000',
      note: '부설주차장 설치제한 지역입니다(조례 제15조). 연면적 3,000㎡ 미만이고 북항 재개발 사업구역 밖이면 별표 8의 최고한도가 적용됩니다.',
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
            sqmPerSpace: '67',
          },
        ],
      },
      facilityText: '1. 위락시설',
      criteriaText: '○시설면적 67㎡당 1대(시설면적/67㎡)',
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
            sqmPerSpace: '100',
          },
        ],
      },
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원은 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장<개정 2013. 7. 10>',
      criteriaText: '○시설면적 100㎡당 1대(시설면적/100㎡)',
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
            sqmPerSpace: '134',
          },
        ],
      },
      facilityText:
        '3. 제1종 근린생활시설[「건축법 시행령」  별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)은 제외한다], 제2종 근린생활시설, 숙박시설<개정 2015. 1. 1>',
      criteriaText: '○시설면적 134㎡당 1대(시설면적/134㎡)',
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
            overSqm: '180',
            baseSpaces: '1',
            sqmPerSpace: '120',
          },
        ],
      },
      facilityText: '4. 단독주택(다가구주택을 제외한다)',
      criteriaText:
        '○시설면적 50㎡ 초과 180㎡ 이하: 1대\n○시설면적 180㎡ 초과: 1대에 180㎡를 초과하는 120㎡당 1대를 더한 대수[1+{(시설면적-180㎡)/120㎡}]',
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
        '5. 다가구주택, 공동주택(기숙사를 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '○「주택건설기준 등에 관한 규정」 제27조제1항에 따라 산정된 주차대수. 다만, 전 주차대수가 세대당 1대에 미달하는 경우에는 세대당 1대(전용면적이 30제곱미터 이하인 경우에는 0.5대) 이상\n○다가구주택, 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따르며, 오피스텔의 경우 1호실을 1세대로 본다.',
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
        '○골프장: 1홀당 10대(홀의 수×10)\n○골프연습장: 1타석당 1대(타석수×1)\n○옥외수영장: 정원 15명당 1대(정원/15명)\n○관람장: 정원 100명당 1대(정원/100명)',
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
      facilityText:
        '7. 수련시설, 공장(아파트형은 제외한다), 발전시설<개정 2015. 1. 1>',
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
      facilityText: '8. 창고시설<개정 2015. 1. 1>',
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
      facilityText: '9. 학생용 기숙사<신설 2015. 1. 1>',
      criteriaText: '○시설면적 400㎡당 1대(시설면적/400㎡)',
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
      criteriaText: '○시설면적 400㎡당 1대(시설면적/400㎡)',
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
            sqmPerSpace: '200',
          },
        ],
      },
      facilityText: '11. 그 밖의 건축물',
      criteriaText: '○시설면적 200㎡당 1대(시설면적/200㎡)',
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
        '가. 제1종 근린생활시설 중 변전소ㆍ양수장ㆍ정수장ㆍ대피소ㆍ공중화장실, 그 밖의 이와  유사한 시설\n나. 종교시설 중 수도원ㆍ수녀원ㆍ제실 및 사당\n다. 동물 및 식물관련시설(도축장 및 도계장은 제외한다)',
      criteriaText:
        '1. 시설물의 종류는 다른 법령에 특별한 규정이 없는 경우에는 「건축법 시행령」 별표 1에 따른 시설물에 따르되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축 또는 설치하려는 경우에는 부설주차장을 설치하지 아니할 수 있다.<개정 2015. 1. 1>',
    },
  ],
})
