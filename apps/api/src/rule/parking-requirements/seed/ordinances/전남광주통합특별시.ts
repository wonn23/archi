import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  INDUSTRIAL,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  PUBLIC_NEIGHBORHOOD,
  SEATED,
  detachedHouse,
  fromDecree,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 광주광역시 주차장 조례 제11조제1항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시',
  title: '광주광역시 주차장 조례',
  serialNo: '2084493',
  promulgationNo: '6644',
  effectiveFrom: '2025-11-11',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2084493',
  article: '제11조제1항, 별표 2',
  managementZones: [],
  reviewConditions: [
    {
      uses: NEIGHBORHOOD_AND_LODGING,
      addressPrefixes: ['전남광주통합특별시 동구'],
      note: '아시아문화전당 주변 등 별표 2 제3호가 따로 정한 지역은 225㎡당 1대입니다. 해당 지역인지 확인해야 합니다.',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('67'),
      facilityText: '1. 위락시설',
      criteriaText: '∘시설면적 67㎡당 1대(시설면적/67㎡)',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원․요양병원 및 격리병원은 제외한다), 운동시설(골프장․골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '∘시설면적 100㎡당 1대(시설면적/100㎡)',
    },
    {
      key: '제4호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: PUBLIC_NEIGHBORHOOD,
      formula: perSqm('134'),
      facilityText:
        '4. 제1종 근린생활시설[｢건축법 시행령｣ 별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)은 제외한다], 제2종 근린생활시설, 숙박시설',
      criteriaText: '∘시설면적 134㎡당 1대(시설면적/134㎡)',
    },
    {
      key: '제5호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '5. 단독주택(다가구주택을 제외한다)',
      criteriaText:
        '∘시설면적 50㎡초과 150㎡이하 : 1대\n∘시설면적 150㎡초과 : 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수\n〔1＋｛(시설면적-150㎡)/100㎡｝〕',
    },
    {
      key: '제6호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '6. 다가구주택, 공동주택(기숙사를 제외한다), 업무시설중 오피스텔',
      criteriaText:
        '∘ ｢주택건설기준 등에 관한 규정｣ 제27조제1항에 따라 산정된 주차대수로 하며, 주차대수가 세대당 1대에 미달하는 경우에는 세대당 1대(전용면적이 30㎡이하인 경우 0.5대) 이상으로 한다. 이 경우 다가구 주택 및 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따르며, 오피스텔은 1호실을 1세대로 본다. 다만, ｢주택법 시행령｣ 제3조에 따른 도시형 생활주택 원룸형은 ｢주택건설기준 등에 관한 규정｣ 제27조에서 정하는 바에 따른다.',
    },
    {
      key: '제7호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '7. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '∘골프장 : 1홀당 10대(홀의수×10)\n∘골프연습장 : 1타석당 1대(타석의수×1)\n∘옥외수영장 : 정원 15인당 1대(정원/15인)\n∘관람장 : 정원 100인당 1대(정원/100인)',
    },
    {
      key: '제8호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '8. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '∘시설면적 350㎡당 1대(시설면적/350㎡)',
    },
    {
      key: '제9호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '9. 창고시설',
      criteriaText: '∘시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제10호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '10. 학생용 기숙사',
      criteriaText: '∘ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제11호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '11. 그 밖의 건축물',
      criteriaText: '∘시설면적 200㎡당 1대(시설면적/200㎡)',
    },
    ...fromDecree('제11조제1항', {keys: ['비고 제1호']}),
  ],
})
