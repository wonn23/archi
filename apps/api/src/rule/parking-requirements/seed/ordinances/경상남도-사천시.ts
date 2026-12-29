import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  MULTI_HOUSEHOLD,
  NO_EXEMPTION_CONDITION,
  NURSING_HOSPITAL_CONDITION,
  SEATED,
  detachedHouse,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 사천시 주차장 조례 제15조, 별표 13. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경상남도 사천시',
  title: '사천시 주차장 조례',
  serialNo: '2112747',
  promulgationNo: '2287',
  effectiveFrom: '2026-02-26',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2112747',
  article: '제15조, 별표 13',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['단독주택'],
      exceptUses: ['다가구주택'],
      zones: ALL_MANAGEMENT_ZONES,
      note: '관리지역의 단독주택은 부설주차장을 설치하지 않아도 됩니다(조례 제15조의2).',
    },
    {
      uses: ['창고시설', '동물 및 식물 관련 시설'],
      zones: ALL_MANAGEMENT_ZONES,
      note: '관리지역의 농업용 시설은 부설주차장을 설치하지 않을 수 있습니다(조례 제15조의2). 해당하는 시설인지 확인해야 합니다.',
    },
    NO_EXEMPTION_CONDITION,
    NURSING_HOSPITAL_CONDITION,
    {
      uses: ['종교시설', '운수시설'],
      note: "조례 별표에 이 용도가 적혀 있지 않습니다. 별표가 옛 용도분류를 쓰고 있을 수 있으므로 '그 밖의 건축물' 기준이 맞는지 확인해야 합니다.",
    },
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('80'),
      facilityText: '1. 위락시설',
      criteriaText: '시설면적 80㎡당 1대',
    },
    {
      key: '제2호',
      uses: [
        '문화 및 집회시설',
        '판매시설',
        '의료시설',
        '운동시설',
        '업무시설',
        '방송통신시설 방송국',
        '장례시설',
      ],
      excludedUses: [...SEATED, '정신병원', '요양병원', '격리병원', '오피스텔'],
      formula: perSqm('150'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다), 판매시설, 의료시설(정신병원, 요양소 및 격리병원을 제외한다), 운동시설(골프장, 골프연습장 및 옥외수영장을 제외한다), 업무시설(오피스텔을 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '시설면적 150㎡당 1대',
    },
    {
      key: '제3호',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('150'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호 바목 및 사목을 제외한다), 제2종근린생활시설, 숙박시설',
      criteriaText:
        '시설면적 150㎡당 1대\n다만, 숙박시설은 주거 및 상업지역 100㎡당 1대, 그 밖의 지역 200㎡당 1대',
    },
    {
      key: '제3호-2',
      region: '주거상업지역',
      uses: ['숙박시설'],
      formula: perSqm('100'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호 바목 및 사목을 제외한다), 제2종근린생활시설, 숙박시설',
      criteriaText:
        '시설면적 150㎡당 1대\n다만, 숙박시설은 주거 및 상업지역 100㎡당 1대, 그 밖의 지역 200㎡당 1대',
    },
    {
      key: '제3호-3',
      region: '주거상업외지역',
      uses: ['숙박시설'],
      formula: perSqm('200'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호 바목 및 사목을 제외한다), 제2종근린생활시설, 숙박시설',
      criteriaText:
        '시설면적 150㎡당 1대\n다만, 숙박시설은 주거 및 상업지역 100㎡당 1대, 그 밖의 지역 200㎡당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('75', '150', '100'),
      facilityText: '4. 단독주택(다가구주택을 제외한다)',
      criteriaText:
        '시설면적 75㎡ 초과 150㎡ 이하: 1대\n시설면적 150㎡ 초과: 1대에 150㎡를 초과하는100㎡당 1대를 더한 대수[1+{(시설면적-150㎡)/100㎡}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사를 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '「주택건설기준 등에 관한 규정」 제27조제1항에 따라 산정된 주차대수. 이 경우 오피스텔의 전용면적은 공동주택의 전용면적 산정 방법을 따른다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '골프장: 1홀당 10대\n골프연습장: 1타석당 1대\n옥외수영장: 정원 10인당 1대\n관람장: 정원 50인당 1대',
    },
    {
      key: '제7호',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '7. 공장(아파트형은 제외한다)',
      criteriaText: '시설면적 350㎡당 1대',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '8. 창고시설',
      criteriaText: '시설면적 400㎡당 1대',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '9. 학생용 기숙사',
      criteriaText: '시설면적 400㎡당 1대',
    },
    {
      key: '제10호',
      uses: ['데이터센터'],
      formula: perSqm('600'),
      facilityText: '10. 방송통신시설 중 데이터센터',
      criteriaText: '시설면적 600㎡당 1대',
    },
    {
      key: '제11호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('250'),
      facilityText: '11. 그 밖의 건축물',
      criteriaText: '시설면적 250㎡당 1대',
    },
  ],
})
