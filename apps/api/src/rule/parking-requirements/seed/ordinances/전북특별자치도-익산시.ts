import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  NO_EXEMPTION_CONDITION,
  SEATED,
  detachedHouse,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 익산시 주차장 설치 및 관리 조례 제12조제1항, 별표 4. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '전북특별자치도 익산시',
  title: '익산시 주차장 설치 및 관리 조례',
  serialNo: '2184393',
  promulgationNo: '2823',
  effectiveFrom: '2026-11-11',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2184393',
  article: '제12조제1항, 별표 4',
  managementZones: [],
  reviewConditions: [
    NO_EXEMPTION_CONDITION,
    {
      uses: ['장례시설'],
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
        '종교시설',
        '판매시설',
        '운수시설',
        '의료시설',
        '운동시설',
        '업무시설',
        '방송통신시설 방송국',
      ],
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다),종교시설,판매시설,운수시설,의료시설(정신병원․요양병원․격리병원을 제외한다),운동시설(골프장․골프연습장․옥외수영장을 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다),방송통신시설 중 방송국',
      criteriaText: '시설면적 100㎡당 1대.',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('150'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」별표1 제3호 바목 및 사목을 제외한다), 제2종 근린 생활시설,숙박시설',
      criteriaText: '시설면적 150㎡당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '135', '100'),
      facilityText: '4. 단독주택 ( 다가구주택을 제외한다 )',
      criteriaText:
        '○시설면적 50㎡ 초과 135㎡ 이하 : 1대\n○시설면적 135㎡초과 :1대에 135㎡를 초과하는\n100㎡당 1대를 더한 대수\n[1+｛(시설면적 - 135㎡) / 100㎡｝]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택․공동주택(기숙사를 제외한다), 업무시설중 오피스텔',
      criteriaText:
        '○ 전용면적 60㎡이하\n세대당 1대\n○ 전용면적 60㎡초과 85㎡이하\n세대당 1.5대\n○ 전용면적 85㎡초과\n75㎡당 1.5대',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장․골프연습장 , 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장의 경우에는 1홀당 10대,\n○ 골프연습장의 경우에는 1타석당 1대,\n○ 옥외수영장의 경우에는 정원 15인당 1대,\n○ 관람장의 경우에는 정원 100인당 1대',
    },
    {
      key: '제7호',
      uses: ['수련시설', '발전시설'],
      formula: perSqm('250'),
      facilityText: '7. 수련시설, 발전시설',
      criteriaText: '○ 시설면적 250㎡당 1대',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '8. 창고시설',
      criteriaText: '○ 시설면적 400㎡당 1대',
    },
    {
      key: '제9호',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('360'),
      facilityText: '9. 공장(아파트형 공장제외)',
      criteriaText: '○ 시설면적 360㎡당 1대',
    },
    {
      key: '제10호',
      uses: ['그 밖의 건축물'],
      excludedUses: ['교육연구시설'],
      formula: perSqm('200'),
      facilityText: '10. 그 밖의 건축물',
      criteriaText:
        '○ 시설면적 200㎡당 1대\n단, 교육연구시설은 시설 면적 150㎡당 1대로\n한다',
    },
    {
      key: '제10호-2',
      uses: ['교육연구시설'],
      formula: perSqm('150'),
      facilityText: '10. 그 밖의 건축물',
      criteriaText:
        '○ 시설면적 200㎡당 1대\n단, 교육연구시설은 시설 면적 150㎡당 1대로\n한다',
    },
  ],
})
