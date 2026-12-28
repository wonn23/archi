import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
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

/** 정읍시 주차장 조례 제14조제1항, 별표 4. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '전북특별자치도 정읍시',
  title: '정읍시 주차장 조례',
  serialNo: '2148155',
  promulgationNo: '2353',
  effectiveFrom: '2026-07-10',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2148155',
  article: '제14조제1항, 별표 4',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['단독주택'],
      zones: ALL_MANAGEMENT_ZONES,
      exceptUses: ['다가구주택'],
      note: '관리지역의 건축면적 120㎡ 이하 단독주택에는 별표 4를 적용하지 않습니다(조례 제14조제1항 단서).',
    },
    NO_EXEMPTION_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('80'),
      facilityText: '1.위락시설',
      criteriaText: '시설면적 80㎡당 1대(시설면적/80㎡)',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('120'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원은 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '시설면적 120㎡당 1대(시설면적/120㎡)',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: PUBLIC_NEIGHBORHOOD,
      formula: perSqm('150'),
      facilityText:
        '3. 제1종 근린생활시설[「건축법 시행령」 별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)은 제외한다], 제2종 근린생활시설, 숙박시설',
      criteriaText: '시설면적150㎡당 1대(시설면적/150㎡)',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '100', '100'),
      facilityText: '4.단독주택(다가구주택을 제외한다)',
      criteriaText:
        '시설면적 50㎡초과 100㎡이하 : 1대\n시설면적 100㎡초과 : 1대에 100㎡를\n초과하는 100㎡당 1대를 더한 대수\n[1+{(시설면적-100㎡)/100㎡}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5.다가구주택, 공동주택(기숙사를 제외 한다), 업무시설 중 오피스텔',
      criteriaText:
        '【전용면적 60㎡ 이하】\n- 세대 또는 가구․실당 1.0대 이상\n【전용면적 60㎡ 초과 ∼ 85㎡ 이하】\n- 세대 또는 가구․실당 1.5대 이상\n【전용면적 85㎡ 초과 ~100㎡ 이하 】\n- 세대 또는 가구․실당 1.6대 이상\n【전용면적 100㎡ 초과 】\n- 세대 또는 가구・실 전용면적 50㎡당 1대이상',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6.골프장․골프연습장․옥외수영장․관람장',
      criteriaText:
        '골프장 – 1홀 당 10대(홀의 수×10대)\n골프연습장 – 1타석 당 1대(타석의 수×1대)\n옥외수영장 - 정원 15인당 1대(정원/15명)\n관람장 - 정원 100인당 1대(정원/100명)',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '7.수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '시설면적 350㎡당 1대(시설면적/350㎡)',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '8.창고시설',
      criteriaText: '시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '9.학생용 기숙사',
      criteriaText: '시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제10호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('250'),
      facilityText: '10.그 밖의 건축물',
      criteriaText: '시설면적 250㎡당 1대',
    },
  ],
})
