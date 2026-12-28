import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  INDUSTRIAL,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  SEATED,
  detachedHouse,
  fromDecree,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 대전광역시 주차장 조례 제16조, 별표 6. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '대전광역시',
  title: '대전광역시 주차장 조례',
  serialNo: '2098193',
  promulgationNo: '6553',
  effectiveFrom: '2025-12-26',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2098193',
  article: '제16조, 별표 6',
  managementZones: [],
  reviewConditions: [
    {
      uses: ['공장'],
      exceptUses: ['지식산업센터'],
      note: '산업단지 안의 공장은 450㎡당 1대입니다(별표 6 제7호 단서).',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('67'),
      facilityText: '1. 위락시설',
      criteriaText: '○ 시설면적 67㎡당 1대(시설면적/67㎡)',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원․요양병원 및 격리병원은 제외한다), 운동시설(골프장·골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '○ 시설면적 100㎡당 1대(시설면적/100㎡)',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('134'),
      facilityText:
        '3. 제1종 근린생활시설, (「건축법 시행령」 별표 1 제3호 바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText: '○ 시설면적 134㎡당 1대(시설면적/134㎡)',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택', '다중주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택, 다중주택(다가구주택을 제외한다)',
      criteriaText:
        '○ 공통: 시설면적 50㎡ 초과 150㎡ 이하이면 1대\n○ 단독주택: 시설면적 150㎡ 초과하면 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수[1+(시설면적-150㎡/100㎡)\n○ 다중주택: 시설면적 150㎡ 초과하면 1대에 150㎡를 초과하는 50㎡당 1대를 더한 대수[1+(시설면적-150㎡/50㎡)',
    },
    {
      key: '제4호-2',
      uses: ['다중주택'],
      formula: detachedHouse('50', '150', '50'),
      facilityText: '4. 단독주택, 다중주택(다가구주택을 제외한다)',
      criteriaText:
        '○ 공통: 시설면적 50㎡ 초과 150㎡ 이하이면 1대\n○ 단독주택: 시설면적 150㎡ 초과하면 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수[1+(시설면적-150㎡/100㎡)\n○ 다중주택: 시설면적 150㎡ 초과하면 1대에 150㎡를 초과하는 50㎡당 1대를 더한 대수[1+(시설면적-150㎡/50㎡)',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사를 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '○ 「주택건설기준 등에 관한 규정」 제27조제1항제1호에 따라 산정된 주차대수.\n- 오피스텔의 전용면적은 공동주택의 전용면적 산정 방법을 따른다.\n- 주차대수가 세대(호실)당 1대에 미달하면 세대(호실)당 1대 (전용면적 30㎡ 이하인 다가구주택의 경우 0.5대) 이상\n○ 「주택법 시행령」 제10조제1항제1호에 따른 원룸형 주택은 「주택건설기준 등에 관한 규정」 제27조제1항제2호에 따른다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장: 1홀당 15대(홀의 수×15)\n○ 골프연습장: 1타석당 1.5대(타석의 수×1.5)\n○ 옥외수영장: 정원 15인당 1대(정원/15인)\n○ 관람장: 정원 100인당 1대(정원/100인)',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('200'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText:
        '○ 시설면적 200㎡당 1대(시설면적/200㎡) 다만, 산업단지 공장용 건축물은 450㎡당 1대 (시설면적/450㎡)',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '8. 창고시설',
      criteriaText: '○ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '9. 학생용 기숙사',
      criteriaText: '○ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제10호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '10. 그 밖의 건축물',
      criteriaText: '○ 시설면적 200㎡당 1대(시설면적/200㎡)',
    },
    ...fromDecree('제16조', {keys: ['비고 제1호']}),
  ],
})
