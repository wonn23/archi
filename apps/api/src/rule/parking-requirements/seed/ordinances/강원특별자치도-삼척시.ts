import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  INDUSTRIAL,
  MULTI_HOUSEHOLD,
  NO_EXEMPTION_CONDITION,
  SEATED,
  detachedHouse,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 삼척시 주차장 설치 및 관리 조례 제36조의2, 별표 5. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '강원특별자치도 삼척시',
  title: '삼척시 주차장 설치 및 관리 조례',
  serialNo: '2117179',
  promulgationNo: '1780',
  effectiveFrom: '2026-03-27',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2117179',
  article: '제36조의2, 별표 5',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [NO_EXEMPTION_CONDITION],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('90'),
      facilityText: '1. 위락시설',
      criteriaText: '○시설면적 90㎡당 1대',
    },
    {
      key: '제2호',
      uses: [
        '문화 및 집회시설',
        '판매시설',
        '운수시설',
        '운동시설',
        '업무시설',
        '방송통신시설 방송국',
        '장례시설',
      ],
      excludedUses: [...GENERAL_EXCLUDED, '예식장'],
      formula: perSqm('130'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원은 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText:
        '○시설면적 130㎡당1대,\n다만 종교시설, 의료시설, 예식장의 경우100㎡당 1대',
    },
    {
      key: '제2호-2',
      uses: ['종교시설', '의료시설', '예식장'],
      excludedUses: ['정신병원', '요양병원', '격리병원'],
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원은 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText:
        '○시설면적 130㎡당1대,\n다만 종교시설, 의료시설, 예식장의 경우100㎡당 1대',
    },
    {
      key: '제3호',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('140'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」별표 1 제3호바목 및 사목은 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText: '○시설면적 140㎡당 1대,\n다만 숙박시설의 경우 120㎡당 1대',
    },
    {
      key: '제3호-2',
      uses: ['숙박시설'],
      formula: perSqm('120'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」별표 1 제3호바목 및 사목은 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText: '○시설면적 140㎡당 1대,\n다만 숙박시설의 경우 120㎡당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택은 제외 한다)',
      criteriaText:
        '○시설면적 50㎡초과 150㎡이하 1대\n○시설면적 150㎡초과:1대에150㎡를 초과하는 100㎡당 1대를 더한 대수\n[1+{(시설면적-150㎡)/100㎡}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사는 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '○업무시설 중 오피스텔은 호실당 1대\n○다가구주택과 공동주택(기숙사 제외)의 경우 전용면적이 60㎡ 이하는 세대당 1대, 85㎡ 이하는 세대당 1.5대, 85㎡를 초과하는 경우 전용면적 50㎡당 1대 이상으로 한다. 이때 합산한 전체 주차대수에서 소수점 이하의 끝수는 이를 한 대로 본다.',
    },
    {
      key: '제5-1호',
      uses: ['도시형생활주택'],
      formula: BY_HOUSEHOLDS,
      facilityText: '5-1. 도시형 생활주택 중 원룸형 주택',
      criteriaText:
        '○원룸형 주택은 세대당 주차대수가 0.8대(세대당 전용면적이 30㎡ 미만인 경우에는 0.7대)이상으로 한다. 이때 합산한 전체 주차대수에서 소수점 이하의 끝수는 이를 한 대로 본다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○골프장:1홀당 10대\n○골프연습장: 1타석당 1대\n○옥외수영장: 정원 15명당 1대\n○관람장: 정원 100명당 1대',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('300'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '○시설면적 300㎡당 1대',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('350'),
      facilityText: '8. 창고시설',
      criteriaText: '○시설면적 350㎡당 1대',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('350'),
      facilityText: '9. 학생용 기숙사',
      criteriaText: '○시설면적 350㎡당 1대',
    },
    {
      key: '제10호',
      uses: ['데이터센터'],
      formula: perSqm('350'),
      facilityText: '10. 방송통신시설 중 데이터센터',
      criteriaText: '○시설면적 350㎡당 1대',
    },
    {
      key: '제11호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('250'),
      facilityText: '11. 그 밖의 건축물',
      criteriaText: '○시설면적 250㎡당 1대',
    },
  ],
})
