import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  BY_HOUSEHOLDS,
  BY_SEATS,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  NO_EXEMPTION_CONDITION,
  PUBLIC_NEIGHBORHOOD,
  SEATED,
  detachedHouse,
  perSqm,
  perSqmFrom,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 순천시 주차장 설치 및 관리 조례 제12조제2항, 별표 3. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 순천시',
  title: '순천시 주차장 설치 및 관리 조례',
  serialNo: '2139803',
  promulgationNo: '2903',
  effectiveFrom: '2026-07-01',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2139803',
  article: '제12조제2항, 별표 3',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['단독주택'],
      exceptUses: ['다가구주택'],
      zones: ALL_MANAGEMENT_ZONES,
      note: '관리지역의 단독주택은 부설주차장을 설치하지 않아도 됩니다(조례 제12조제1항).',
    },
    {
      uses: ['창고시설', '동물 및 식물 관련 시설'],
      zones: ALL_MANAGEMENT_ZONES,
      note: '관리지역의 농업용 시설은 부설주차장을 설치하지 않을 수 있습니다(조례 제12조제1항). 해당하는 시설인지 확인해야 합니다.',
    },
    {
      uses: ['단독주택'],
      exceptUses: ['다가구주택'],
      zones: ['보전녹지지역', '생산녹지지역', '자연녹지지역'],
      note: '읍·면의 녹지지역은 2분의 1을 완화하여 설치할 수 있습니다(별표 3 제5호 단서).',
    },
    NO_EXEMPTION_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('70'),
      facilityText: '1. 위락시설',
      criteriaText: '○ 시설면적 70㎡당 1대(시설면적/70㎡)',
    },
    {
      key: '제2호',
      uses: [
        '문화 및 집회시설',
        '종교시설',
        '판매시설',
        '의료시설',
        '장례시설',
      ],
      excludedUses: ['관람장', '정신병원', '요양병원', '격리병원'],
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 의료시설(정신병원·요양병원 및 격리병원은 제외한다), 장례식장',
      criteriaText: '○ 시설면적 100㎡당 1대(시설면적/100㎡)',
    },
    {
      key: '제3호',
      uses: ['운수시설', '운동시설', '업무시설', '방송통신시설 방송국'],
      excludedUses: [
        '골프장',
        '골프연습장',
        '옥외수영장',
        '외국공관',
        '오피스텔',
      ],
      formula: perSqm('120'),
      facilityText:
        '3. 운수시설, 운동시설(골프장·골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국',
      criteriaText: '○ 시설면적 120㎡당 1대(시설면적/120㎡)',
    },
    {
      key: '제4호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: PUBLIC_NEIGHBORHOOD,
      formula: perSqm('135'),
      facilityText:
        '4. 제1종 근린생활시설[「건축법 시행령」 별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)은 제외한다], 제2종 근린생활시설, 숙박시설',
      criteriaText: '○ 시설면적 135㎡당 1대(시설면적/135㎡)',
    },
    {
      key: '제5호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '5. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '○ 시설면적 50㎡ 초과 150㎡ 이하 : 1대\n○ 시설면적 150㎡ 초과 : 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수[1+{(시설면적-150㎡)/100㎡}]\n다만, 읍면의 녹지지역인 경우는 2분의 1을 완화하여 설치 가능',
    },
    {
      key: '제6호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '6. 다가구주택, 공동주택(기숙사는 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '○ 전용면적을 기준으로 85㎡ 이하인 경우 75㎡당 1대, 전용면적이 85㎡를 초과하는 경우 65㎡당 1대로 한다. 다만, 전체 주차대수가 세대당 1대에 미달되는 경우에는 세대당 1대 이상',
    },
    {
      key: '제7호',
      uses: ['도시형생활주택'],
      formula: BY_HOUSEHOLDS,
      facilityText: '7. 「주택법」시행령 제10조제1항제1호에 따른 원룸형 주택',
      criteriaText:
        '○ 세대당 0.8대(세대당 전용면적이 30제곱미터 미만인 경우에는 0.7대)',
    },
    {
      key: '제8호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '8. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장: 1홀당 10대(홀의 수×10)\n○ 골프연습장: 1타석당 1대(타석의 수×1)\n○ 옥외수영장: 정원 15명당 1대(정원/15명)\n○ 관람장: 정원 100명당 1대(정원/100명)',
    },
    {
      key: '제9호',
      uses: ['수련시설', '발전시설'],
      formula: perSqm('350'),
      facilityText: '9. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText:
        '○ 시설면적 350㎡당 1대(시설면적/350㎡)\n단, 1만㎡ 이상 공장(아파트형은 제외)의 경우에는 450㎡당 1대',
    },
    {
      key: '제9호-2',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqmFrom('350', '10000', '450'),
      facilityText: '9. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText:
        '○ 시설면적 350㎡당 1대(시설면적/350㎡)\n단, 1만㎡ 이상 공장(아파트형은 제외)의 경우에는 450㎡당 1대',
    },
    {
      key: '제10호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '10. 창고시설',
      criteriaText: '○ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제11호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '11. 학생용 기숙사',
      criteriaText: '○ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제12호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('300'),
      facilityText: '12. 그 밖의 건축물',
      criteriaText: '○ 시설면적 300㎡당 1대(시설면적/300㎡)',
    },
  ],
})
