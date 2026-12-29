import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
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
  detachedHouse,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 의왕시 주차장설치 및 관리 조례 제16조제1항, 별표 5. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 의왕시',
  title: '의왕시 주차장설치 및 관리 조례',
  serialNo: '2153459',
  promulgationNo: '2336',
  effectiveFrom: '2026-05-07',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2153459',
  article: '제16조제1항, 별표 5',
  managementZones: [],
  reviewConditions: [NO_EXEMPTION_CONDITION],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('70'),
      facilityText: '1. 위락시설',
      criteriaText: '○ 시설면적 70㎡당 1대',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원·요양병원 및 격리병원은 제외한다), 운동시설(골프장·골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례시설',
      criteriaText: '○ 시설면적 100㎡당 1대',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: PUBLIC_NEIGHBORHOOD,
      formula: perSqm('120'),
      facilityText:
        '3. 제1종 근린생활시설[「건축법 시행령」 별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)은 제외한다], 제2종 근린생활시설, 숙박시설',
      criteriaText: '○ 시설면적 120㎡당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '120', '100'),
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '○ 시설면적 50㎡ 초과120㎡ 이하: 1대\n○ 시설면적 120㎡ 초과: 1대에 120㎡를 초과하는 100㎡당 1대를 더한 대수[1+{(시설면적-120㎡)/100㎡}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5.다가구주택, 공동주택(기숙사는 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '○ 전용면적 85㎡이하인 경우 전용면적 합계를 기준으로 85㎡당 1대, 전용면적이 85㎡를 초과하는 경우 전용면적 합계를 기준으로 70㎡당 1대로 한다. 다만, 전체 주차대수가 세대(가구)당 또는 호실 당 1대에 미달되는 경우에는 세대(가구) 당 또는 호실당 1대 이상\n○ 단,도시형생활주택중 원룸형의 경우 세대당 0.9대(세대당 전용면적 30제곱미터 미만인 경우 0.7대)\n○ 「공공주택 특별법 시행령」 제37조제4항에 따라 공공주택사업자에게 매도하기로 약정을 체결한 주택의 경우 세대당 전용면적 30제곱미터 미만인 세대는 세대당 주차대수를 0.3대로 적용할 수 있다\n○ 산정된 주차대수가 소수점 이하의 끝수는 이를 한 대로 본다',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장: 1홀당 10대\n○ 골프연습장: 1타석당 1대\n○ 옥외수영장: 정원 15명당 1대\n○ 관람장: 정원 100명당 1대',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('200'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '○ 시설면적 200㎡당 1대(시설면적/200㎡)',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('200'),
      facilityText: '8. 창고시설',
      criteriaText: '○ 시설면적 200㎡당 1대(시설면적/200㎡)',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('300'),
      facilityText: '9. 학생용 기숙사',
      criteriaText: '○ 시설면적 300㎡당 1대(시설면적/300㎡)',
    },
    {
      key: '제10호',
      uses: ['그 밖의 건축물'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('200'),
      facilityText: '10. 그 밖의 건축물',
      criteriaText:
        '○ 시설면적 200㎡당 1대(시설면적/200㎡)\n(단,「산업집적 활성화 및 공장설립에 관한 법률」에 따른 아파트형공장에 해당되는 건축 물은 시설면적 150㎡당 1대)',
    },
    {
      key: '제10호-2',
      uses: ['지식산업센터'],
      formula: perSqm('150'),
      facilityText: '10. 그 밖의 건축물',
      criteriaText:
        '○ 시설면적 200㎡당 1대(시설면적/200㎡)\n(단,「산업집적 활성화 및 공장설립에 관한 법률」에 따른 아파트형공장에 해당되는 건축 물은 시설면적 150㎡당 1대)',
    },
  ],
})
