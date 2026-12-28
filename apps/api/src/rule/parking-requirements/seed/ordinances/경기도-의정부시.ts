import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_ROOMS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  INDUSTRIAL,
  NEIGHBORHOOD_AND_LODGING,
  NO_EXEMPTION_CONDITION,
  SEATED,
  detachedHouse,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 의정부시 주차장 설치 및 관리 조례 제11조, 별표 3. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 의정부시',
  title: '의정부시 주차장 설치 및 관리 조례',
  serialNo: '2186939',
  promulgationNo: '3744',
  effectiveFrom: '2026-11-16',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2186939',
  article: '제11조, 별표 3',
  managementZones: [],
  reviewConditions: [NO_EXEMPTION_CONDITION],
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
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원병원․요양병원 및 격리병원은 제외한다), 운동시설(골프장․골프연습장 및 옥외수영장을 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '○ 시설면적 100㎡당 1대(시설면적/100㎡)',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: [...ALL_PUBLIC_NEIGHBORHOOD, '생활숙박시설'],
      formula: perSqm('134'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」별표 1 제3호 바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '○ 시설면적 134㎡당 1대 (시설면적/134㎡)\n다만, 생활숙박시설은 호실당 1대로 한다.',
    },
    {
      key: '제3호-2',
      uses: ['생활숙박시설'],
      formula: BY_ROOMS,
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」별표 1 제3호 바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '○ 시설면적 134㎡당 1대 (시설면적/134㎡)\n다만, 생활숙박시설은 호실당 1대로 한다.',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '134', '85'),
      facilityText: '4. 단독주택(다가구주택을 제외한다)',
      criteriaText:
        '○ 시설면적 50㎡초과 134㎡이하 1대,\n○ 시설면적 134㎡초과 : 1대에 134㎡를 초과하는 85㎡당 1대를 더한 대수\n[ 1+｛(시설면적-134㎡)/85㎡｝]',
    },
    {
      key: '제5호',
      uses: ['다가구주택'],
      formula: BY_HOUSEHOLDS,
      facilityText: '5. 다가구주택',
      criteriaText:
        '○ 「주택건설기준 등에 관한 규정」제27조제1항에서 정하는 바에 따라 산정된 주차대수. 이 경우 전용면적은 공동주택의 전용면적 산정방법을 따른다.',
    },
    {
      key: '제6호',
      uses: ['오피스텔', '공동주택'],
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText: '6. 공동주택(기숙사를 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '○ 전용면적을 기준으로 85㎡이하인 경우 전용면적의 합계를 기준으로 70㎡당 1대, 전용 면적이 85㎡를 초과하는 경우 전용면적의 합계를 기준으로 65㎡당 1대로 한다. 다만, 전체 주차대수가 세대 당 또는 호실당 1대에 미달 되는 경우에는 세대 또는 호실 당 1대 이상이 되도록 하여야 한다. 이 경우 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따른다.(소수 이하의 끝수는 1대로 본다.)\n○ 「주택건설기준 등에 관한 규정」 제27조제1항제2호에 따른 도시형 생활주택은 세대당 주차대수를 1대(세대당 전용면적이 30㎡ 이상 60㎡ 이하인 경우에는 0.9대, 세대당 전용면적이 30㎡미만인 경우에는 0.7대)이상이 되도록 주차장을 설치한다.(소수 이하의 끝수는 1대로 본다.)',
    },
    {
      key: '제7호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '7. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장 : 1홀당 15대(홀의 수 ×15),\n○ 골프연습장 : 1타석당1.5대(타석의 수×1.5)\n○ 옥외수영장 : 정원 10명당 1대,(정원/10명)\n○ 관람장 : 정원 70명당 1대(정원/70명)',
    },
    {
      key: '제8호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '8. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '○ 시설면적 350㎡당 1대(시설면적/350㎡)',
    },
    {
      key: '제9호',
      uses: ['창고시설'],
      formula: perSqm('350'),
      facilityText: '9. 창고시설',
      criteriaText: '○ 시설면적 350㎡당 1대(시설면적/350㎡)',
    },
    {
      key: '제10호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('250'),
      facilityText: '10. 기타 건축물',
      criteriaText: '○ 시설면적 250㎡당 1대(시설면적/250㎡)',
    },
  ],
})
