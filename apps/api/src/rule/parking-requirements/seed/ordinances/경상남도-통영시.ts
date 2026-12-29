import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  INDUSTRIAL,
  MULTI_HOUSEHOLD,
  NO_EXEMPTION_CONDITION,
  NURSING_HOSPITAL_CONDITION,
  SEATED,
  byBands,
  detachedHouse,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 통영시 주차장 조례 제13조, 별표 7. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경상남도 통영시',
  title: '통영시 주차장 조례',
  serialNo: '2039005',
  promulgationNo: '1983',
  effectiveFrom: '2025-05-16',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2039005',
  article: '제13조, 별표 7',
  managementZones: [],
  reviewConditions: [
    {
      uses: ['종교집회장', '공연장'],
      fromSqm: '500',
      note: '종교집회장과 공연장은 시설면적 85㎡당 1대입니다(별표 7 제2호 단서).',
    },
    NO_EXEMPTION_CONDITION,
    NURSING_HOSPITAL_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('80'),
      facilityText: '1. 위락시설',
      criteriaText: 'ㆍ시설면적 80제곱미터당 1대',
    },
    {
      key: '제2호',
      uses: [
        '문화 및 집회시설',
        '종교시설',
        '운동시설',
        '방송통신시설 방송국',
        '장례시설',
      ],
      excludedUses: [...SEATED, '집회장'],
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다) 종교시설·판매시설·운수시설, 의료시설(정신병원·요양소 및 격리병원은 제외한다), 운동시설(골프장. 골프연습장 및 옥외수영장은 제외한다), 업무시설 (외국공관 및 오피스텔은 제외한다),방송통신시설 중 방송국, 장례식장',
      criteriaText:
        'ㆍ시설면적 100제곱미터당 1대\n단, 종교집회장, 공연장, 집회장, 업무시설, 의료시설(정신병원, 요양소, 격리병원 제외) 판매 및 영업시설은 시설면적 85제곱미터 당 1대',
    },
    {
      key: '제2호-2',
      uses: ['집회장', '업무시설', '의료시설', '판매시설', '운수시설'],
      excludedUses: [
        '정신병원',
        '요양병원',
        '격리병원',
        '외국공관',
        '오피스텔',
      ],
      formula: perSqm('85'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다) 종교시설·판매시설·운수시설, 의료시설(정신병원·요양소 및 격리병원은 제외한다), 운동시설(골프장. 골프연습장 및 옥외수영장은 제외한다), 업무시설 (외국공관 및 오피스텔은 제외한다),방송통신시설 중 방송국, 장례식장',
      criteriaText:
        'ㆍ시설면적 100제곱미터당 1대\n단, 종교집회장, 공연장, 집회장, 업무시설, 의료시설(정신병원, 요양소, 격리병원 제외) 판매 및 영업시설은 시설면적 85제곱미터 당 1대',
    },
    {
      key: '제3호',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('120'),
      facilityText:
        '3. 제1종 근린생활시설(건축법시행령 별표1 제3호 바목 및 사목은 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        'ㆍ시설면적 120제곱미터당 1대\n단, 숙박시설은 100제곱미터당 1대',
    },
    {
      key: '제3호-2',
      uses: ['숙박시설'],
      formula: perSqm('100'),
      facilityText:
        '3. 제1종 근린생활시설(건축법시행령 별표1 제3호 바목 및 사목은 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        'ㆍ시설면적 120제곱미터당 1대\n단, 숙박시설은 100제곱미터당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다중주택', '공관', '다가구주택'],
      formula: byBands({overSqm: '100', baseSpaces: '1', sqmPerSpace: '85'}),
      facilityText: '4. 단독주택(다중주택, 공관, 다가구주택은 제외한다)',
      criteriaText:
        'ㆍ시설면적 100제곱미터 초과 : 1대에 100\n제곱미터를 초과하는 85제곱미터당 1대를 더한 대수 [1+{(시설면적-100)/85}]',
    },
    {
      key: '제4호의2',
      uses: ['다중주택', '공관'],
      formula: detachedHouse('85', '100', '85'),
      facilityText: '4의2. 단독주택 중 다중주택, 공관',
      criteriaText:
        'ㆍ시설면적 85제곱미터초과 100제곱미터\n이하 : 1대\nㆍ시설면적 100제곱미터 초과 : 1대에 100제곱미터를 초과하는 85제곱미터 1대를 더한 대수 [1+{(시설면적-100)/85}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 공동주택(도시형생활주택 원룸형을 포함하며, 기숙사는 제외한다),다가구주택, 업무시설 중 오피스텔',
      criteriaText:
        'ㆍ세대(실)당 1대 단, 전용면적이 60제곱\n미터 미만인 경우에는 세대(실)당 0.7대\nㆍ전용면적이 85제곱미터를 초과하는\n경우에는 전용면적 75제곱미터당 1대',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        'ㆍ골프장 : 1홀당 10대\nㆍ골프연습장 : 1타석당 1대\nㆍ옥외수영장 : 정원10인 당 1대\nㆍ관람장 : 정원 50인당 1대',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '7. 수련시설. 공장(아파트형공장은 제외한다) 발전시설',
      criteriaText: 'ㆍ시설면적: 350제곱미터당 1대',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '8. 창고시설',
      criteriaText: 'ㆍ시설면적: 400제곱미터당 1대',
    },
    {
      key: '제9호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '9. 그 밖의 건축물',
      criteriaText: 'ㆍ시설면적: 200제곱미터당 1대',
    },
  ],
})
