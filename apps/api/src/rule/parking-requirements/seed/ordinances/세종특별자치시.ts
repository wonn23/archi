import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  INDUSTRIAL,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  NO_EXEMPTION_CONDITION,
  PUBLIC_NEIGHBORHOOD,
  SEATED,
  byBands,
  detachedHouse,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 세종특별자치시 주차장 설치 및 관리 조례 제17조제1항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '세종특별자치시',
  title: '세종특별자치시 주차장 설치 및 관리 조례',
  serialNo: '2056965',
  promulgationNo: '2804',
  effectiveFrom: '2025-07-14',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2056965',
  article: '제17조제1항, 별표 2',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['공장'],
      exceptUses: ['지식산업센터'],
      addressPrefixes: [
        '세종특별자치시 조치원읍',
        '세종특별자치시 연기면',
        '세종특별자치시 연동면',
        '세종특별자치시 부강면',
        '세종특별자치시 금남면',
        '세종특별자치시 장군면',
        '세종특별자치시 연서면',
        '세종특별자치시 전의면',
        '세종특별자치시 전동면',
        '세종특별자치시 소정면',
      ],
      note: '산업단지 안의 공장은 400㎡당 1대입니다(별표 2 제7호 단서).',
    },
    {
      uses: ['데이터센터'],
      note: '산업단지 안의 데이터센터는 800㎡당 1대입니다(별표 3 제7호 단서).',
    },
    {
      addressPrefixes: [
        '세종특별자치시 연기면',
        '세종특별자치시 연동면',
        '세종특별자치시 부강면',
        '세종특별자치시 금남면',
        '세종특별자치시 장군면',
      ],
      note: '행정중심복합도시 예정지역(해제된 지역 포함)이면 별표 2가 아니라 별표 3을 적용합니다(조례 제17조제2항). 예정지역인지 확인해야 합니다.',
    },
    NO_EXEMPTION_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      region: '읍면지역',
      uses: ['위락시설'],
      formula: perSqm('100'),
      facilityText: '1. 위락시설',
      criteriaText: '◦시설면적 100㎡당 1대(시설면적/100㎡)',
    },
    {
      key: '제2호',
      region: '읍면지역',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('134'),
      facilityText:
        '2. 문화 및 집회시설(관람장 제외), 종교시설, 판매시설, 운수시설, 의료시설 (정신병원. 요양소 및 격리병원은 제외), 운동시설(골프장, 골프연습장 및 옥외수영장은 제외), 업무시설(외국공관 및 오피스텔은 제외), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '◦시설면적 134㎡당 1대(시설면적/134㎡)',
    },
    {
      key: '제3호',
      region: '읍면지역',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: PUBLIC_NEIGHBORHOOD,
      formula: perSqm('150'),
      facilityText:
        '3. 제1종 근린생활시설[「건축법 시행령」 별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)은 제외한다], 제2종 근린생활시설, 숙박시설',
      criteriaText: '◦시설면적 150㎡당 1대(시설면적/150㎡)',
    },
    {
      key: '제4호',
      region: '읍면지역',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택 제외)',
      criteriaText:
        '◦시설면적 50㎡초과 150㎡이하: 1대\n◦시설면적 150㎡초과: 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수\n[1+{(시설면적-150㎡)/100㎡}]',
    },
    {
      key: '제5호',
      region: '읍면지역',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사 제외), 업무시설 중 오피스텔',
      criteriaText:
        '◦다가구주택, 공동주택(기숙사 및 도시형생활주택 중 원룸형 제외), 업무시설 중 오피스텔: 전용면적 합계를 기준으로 ①,②에서 정하는 면적당 대수의 비율로 산정한 주차대수 이상의 주차장을 설치하되, 세대당 주차대수가 1대 이상이 되도록 하여야 한다. 이 경우 다가구주택 및 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따르되, 오피스텔 1호실을 1세대로 본다.\n① 전용면적 85㎡이하: 85㎡당 1대\n② 전용면적 85㎡초과: 70㎡당 1대\n◦ 도시형생활주택(원룸형)\n·세대당 0.9대(세대당 전용 면적이 30㎡ 미만인 경우에는 0.75대) 이상',
    },
    {
      key: '제6호',
      region: '읍면지역',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '◦골프장: 1홀당 15대(홀의 수×15)\n◦골프연습장: 1타석당 1.5대(타석의 수×1.5)\n◦옥외수영장: 정원 15인당 1대(정원/15인)\n◦관람장: 정원 100인당 1대(정원/100인)',
    },
    {
      key: '제7호',
      region: '읍면지역',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('300'),
      facilityText: '7. 수련시설, 공장(아파트형 제외), 발전시설',
      criteriaText:
        '◦시설면적 300㎡당 1대(시설면적/300㎡). 다만, 산업단지 내 공장용 건축물은 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제8호',
      region: '읍면지역',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '8. 창고시설',
      criteriaText: '◦시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제9호',
      region: '읍면지역',
      uses: ['그 밖의 건축물'],
      formula: perSqm('300'),
      facilityText: '9. 그 밖의 건축물',
      criteriaText: '◦시설면적 300㎡당 1대(시설면적/300㎡)',
    },
    {
      key: '제1호',
      article: '제17조제2항, 별표 3',
      region: '동지역',
      uses: ['위락시설'],
      formula: perSqm('67'),
      facilityText: '1. 위락시설',
      criteriaText: '◦시설면적 67㎡당 1대(시설면적/67㎡)',
    },
    {
      key: '제2호',
      article: '제17조제2항, 별표 3',
      region: '동지역',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외), 종교단체, 판매시설, 운수시설, 의료시설(정신병원. 요양소 및 격리병원은 제외), 운동시설(골프장, 골프연습장, 및 옥외수영장은 제외), 업무시설(외국공관 및 오피스텔은 제외), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '◦시설면적 100㎡당 1대 (시설면적/100㎡)',
    },
    {
      key: '제3호',
      article: '제17조제2항, 별표 3',
      region: '동지역',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('100'),
      facilityText:
        '3. 제1종 근린생활시설,(건축법시행령 별표1 제3호 바목 및 사목 제외), 제2종근린생활시설, 숙박시설',
      criteriaText: '◦시설면적 100㎡당 1대 (시설면적/100㎡)',
    },
    {
      key: '제4호',
      article: '제17조제2항, 별표 3',
      region: '동지역',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: byBands(
        {overSqm: '50', baseSpaces: '1', sqmPerSpace: null},
        {overSqm: '150', baseSpaces: '2', sqmPerSpace: null},
        {overSqm: '250', baseSpaces: '3', sqmPerSpace: null},
      ),
      facilityText: '4. 단독주택(다가구주택 제외)',
      criteriaText:
        '◦시설면적 50㎡초과 150㎡이하: 1대 이상\n◦시설면적 150㎡초과 250㎡이하: 2대 이상\n◦시설면적 250㎡초과: 3대 이상',
    },
    {
      key: '제5호',
      article: '제17조제2항, 별표 3',
      region: '동지역',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사 제외), 업무시설 중 오피스텔',
      criteriaText:
        '◦다가구주택, 공동주택(기숙사 및 도시형생활주택 중 원룸형 제외), 업무시설 중 오피스텔: 전용면적 합계를 기준으로 ①,②에서 정하는 면적당 대수의 비율로 산정한 주차대수 이상의 주차장을 설치하되, 세대당 주차대수가 1.5대 (세대당 전용면적이 60㎡ 이하인 경우에는 1.05대)이상이 되도록 하여야 한다. 이 경우 다가구주택 및 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따르되, 오피스텔 1호실을 1세대로 본다.\n① 전용면적 85㎡이하: 85㎡당 1대\n② 전용면적 85㎡초과: 70㎡당 1대\n◦ 도시형생활주택(원룸형)\n·세대당 0.9대(세대당 전용 면적이 30㎡ 미만인 경우에는 0.75대) 이상',
    },
    {
      key: '제6호',
      article: '제17조제2항, 별표 3',
      region: '동지역',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '◦골프장: 1홀당 15대\n◦골프연습장: 1타석당 1.5대\n◦옥외수영장: 정원 10인당 1대\n◦관람장: 정원 70인당 1대',
    },
    {
      key: '제7호',
      article: '제17조제2항, 별표 3',
      region: '동지역',
      uses: ['지식산업센터'],
      formula: perSqm('150'),
      facilityText: '7. 그 밖의 건축물',
      criteriaText:
        '◦시설면적 200㎡당 1대\n다만, 「산업집적활성화 및 공장설립에 관한 법률」에 따른 지식산업센터에 해당되는 건축물은 시설면적 150㎡마다 1대(시설면적/150㎡)로 하며, 산업단지 내 방송통신시설 중 데이터센터는 시설면적 800㎡당 1대(시설면적/800㎡)로 한다.',
    },
    {
      key: '제7호-2',
      article: '제17조제2항, 별표 3',
      region: '동지역',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '7. 그 밖의 건축물',
      criteriaText:
        '◦시설면적 200㎡당 1대\n다만, 「산업집적활성화 및 공장설립에 관한 법률」에 따른 지식산업센터에 해당되는 건축물은 시설면적 150㎡마다 1대(시설면적/150㎡)로 하며, 산업단지 내 방송통신시설 중 데이터센터는 시설면적 800㎡당 1대(시설면적/800㎡)로 한다.',
    },
  ],
})
