import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_ROOMS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  INDUSTRIAL,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 충주시 주차장 조례 제14조제1항, 별표 6. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '충청북도 충주시',
  title: '충주시 주차장 조례',
  serialNo: '2126709',
  promulgationNo: '2529',
  effectiveFrom: '2026-06-02',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2126709',
  article: '제14조제1항, 별표 6',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['공장'],
      zones: ALL_MANAGEMENT_ZONES,
      exceptUses: ['지식산업센터'],
      note: '관리지역의 공장에는 별표 6을 적용하지 않습니다(조례 제14조제2항).',
    },
    {
      exceptUses: ['공장', '다가구주택'],
      zones: ALL_MANAGEMENT_ZONES,
      belowSqm: '500',
      note: '관리지역의 건축신고 대상 건축물(다가구주택 제외)에는 별표 6을 적용하지 않습니다(조례 제14조제2항). 신고 대상인지 확인해야 합니다.',
    },
    {
      exceptUses: ['공동주택'],
      addressPrefixes: ['충청북도 충주시 주덕읍'],
      note: '주덕읍의 시설물(공동주택 제외)은 별표 6 기준의 90%를 적용합니다(조례 제14조제1항 단서).',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('100'),
      facilityText: '1. 위락시설',
      criteriaText: '○ 시설면적 100㎡당 1대(시설면적/100㎡)',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('150'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설 (정신병원ㆍ요양병원 및 격리병원은 제외한다), 운동시설,(골프장ㆍ골프연습장ㆍ옥외수영장은 제외한다), 업무시설(외국공관과 오피스텔은 제외한다), 방송통신시설 중 방송국 장례식장',
      criteriaText: '○ 시설면적 150㎡당 1대(시설면적/150㎡)',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: [...ALL_PUBLIC_NEIGHBORHOOD, '생활숙박시설'],
      formula: perSqm('200'),
      facilityText:
        '3. 제1종 근린생활시설 (「건축법 시행령」 별표 1 제3호 바목과 사목은 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '○ 시설면적 200㎡당 1대(시설면적/200㎡)\n○ 생활형 숙박시설 : 호실당 0.6대',
    },
    {
      key: '제3호-2',
      uses: ['생활숙박시설'],
      formula: BY_ROOMS,
      facilityText:
        '3. 제1종 근린생활시설 (「건축법 시행령」 별표 1 제3호 바목과 사목은 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '○ 시설면적 200㎡당 1대(시설면적/200㎡)\n○ 생활형 숙박시설 : 호실당 0.6대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '○ 시설면적 50㎡ 초과 150㎡ 이하 : 1대\n○ 시설면적 150㎡ 초과 : 1대에 150㎡를\n초과하는 100㎡당\n1대를 더한 수\n[1＋{(시설면적-150㎡)/100㎡}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사는 제외한다), 도시형 생활주택, 업무시설 중 오피스텔',
      criteriaText:
        '○ 「주택건설기준 등에 관한 규정」 제27조제1항에\n따라 산정된 주차대수. 이때 다가구주택과\n오피스텔의 전용면적은 공동주택의 전용면적\n산정방법을 따른다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장 : 1홀당 10대(홀의 수×10)\n○ 골프연습장 : 1타석당 1대(타석의 수×1)\n○ 옥외수영장 : 정원 15명당 1대(정원/15)\n○ 관람장 : 정원 100명당 1대(정원/100)',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '○ 시설면적 350㎡당 1대(시설면적/350㎡)',
    },
    {
      key: '제8호',
      uses: ['창고시설', '데이터센터'],
      formula: perSqm('400'),
      facilityText: '8. 창고시설, 방송통신시설 중 데이터 센터',
      criteriaText: '○ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제9호',
      uses: ['임대형기숙사'],
      formula: perSqm('150'),
      facilityText: '9. 기숙사 시설 중 임대형기숙사',
      criteriaText: '○ 시설면적 150㎡당 1대(시설면적/150㎡)',
    },
    {
      key: '제10호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('300'),
      facilityText: '10. 그 밖의 건축물',
      criteriaText: '○ 시설면적 300㎡당 1대(시설면적/300㎡)',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소․양수장․정수장․대피소․공중화장실, 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원ㆍ수녀원ㆍ제실(祭室)ㆍ사당\n다. 동물ㆍ식물관련 시설(도축장과 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없는 한 「건축법 시행령」 별표 1에 따른 시설물을 따르되, 다음 각 목의 어느 하나에 해당하는 시설물 등을 건축하거나 설치할 때에는 부설주차장을 설치하지 않을 수 있다.',
    ),
  ],
})
