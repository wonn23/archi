import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  BY_HOUSEHOLDS,
  INDUSTRIAL,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  PUBLIC_NEIGHBORHOOD,
  fromDecree,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 여수시 주차장 조례 제17조제1항, 별표 10. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 여수시',
  title: '여수시 주차장 조례',
  serialNo: '2184495',
  promulgationNo: '2311',
  effectiveFrom: '2026-11-11',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2184495',
  article: '제17조제1항, 별표 10',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      addressPrefixes: [
        '전남광주통합특별시 여수시 남면',
        '전남광주통합특별시 여수시 화정면',
        '전남광주통합특별시 여수시 삼산면',
        '전남광주통합특별시 여수시 경호동',
      ],
      note: '도서지역은 별표 10이 아니라 별표 11을 적용합니다(조례 제17조제1항 단서). 도서지역인지 확인해야 합니다.',
    },
    {
      uses: ['단독주택'],
      zones: ALL_MANAGEMENT_ZONES,
      exceptUses: ['다가구주택'],
      note: '관리지역의 단독주택은 부설주차장 설치대상에서 제외합니다(조례 제17조제2항 단서).',
    },
    {
      uses: ['창고시설', '동물 및 식물 관련 시설'],
      zones: ALL_MANAGEMENT_ZONES,
      note: '관리지역의 농지법 제32조제1항제3호 시설은 부설주차장 설치대상에서 제외합니다(조례 제17조제2항 단서).',
    },
    {
      uses: ['생활숙박시설'],
      note: '면적 기준과 호실당 0.7대 가운데 많은 쪽을 적용합니다. 호실 수를 확인해야 합니다.',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      region: '도시지역',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
      excludedUses: PUBLIC_NEIGHBORHOOD,
      formula: perSqm('180'),
      facilityText:
        '1. 제1종 근린생활시설[「건축법 시행령」 별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)은 제외한다], 제2종 근린생활시설',
      criteriaText: '○ 시설면적 180㎡당 1대(시설면적/180㎡)',
    },
    {
      key: '제2호',
      region: '도시지역',
      uses: ['숙박시설'],
      excludedUses: ['생활숙박시설'],
      formula: perSqm('120'),
      facilityText: '2. 숙박시설',
      criteriaText:
        '○ 시설면적 120㎡당 1대(시설면적/120㎡)\n○ 생활숙박시설은 100㎡당 1대 또는 호실 당 0.7대 중 큰 대수 적용',
    },
    {
      key: '제2호-2',
      region: '도시지역',
      uses: ['생활숙박시설'],
      formula: perSqm('100'),
      facilityText: '2. 숙박시설',
      criteriaText:
        '○ 시설면적 120㎡당 1대(시설면적/120㎡)\n○ 생활숙박시설은 100㎡당 1대 또는 호실 당 0.7대 중 큰 대수 적용',
    },
    {
      key: '제3호',
      region: '도시지역',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '3. 다가구주택, 공동주택(기숙사 및 「주택법 시행령」제10조제1항제1호에 따른 아파트형 주택은 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '○ 전용면적 85㎡ 이하: 1/65(대/㎡), 85㎡ 초과: 1/57(대/㎡)\n○ 위 표에 따른 주차대수 이상의 주차장을 설치하되, 세대 또는 호실(업무시설 중 오피스텔)당 주차대수가 1대 이상이 되도록 하여야 한다.',
    },
    {
      key: '제4호',
      region: '도시지역',
      uses: ['도시형생활주택'],
      formula: BY_HOUSEHOLDS,
      facilityText: '4.「주택법 시행령」제10조제1항제1호에 따른 아파트형 주택',
      criteriaText:
        '○ 세대당 주차대수가 0.9대(세대당 전용면적이 30제곱미터 미만인 경우에는 0.75대)이상',
    },
    {
      key: '제5호',
      region: '도시지역',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '5. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '○ 시설면적 350㎡당 1대(시설면적/350㎡)',
    },
    ...fromDecree('제17조제1항', {
      keys: [
        '제1호',
        '제2호',
        '제4호',
        '제6호',
        '제8호',
        '제9호',
        '제10호',
        '제11호',
        '비고 제1호',
      ],
      region: '도시지역',
    }),
    ...fromDecree('제17조제2항', {region: '관리지역'}),
  ],
})
