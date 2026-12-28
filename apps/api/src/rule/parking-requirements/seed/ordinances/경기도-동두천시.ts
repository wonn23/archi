import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_ROOMS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  INDUSTRIAL,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  NO_EXEMPTION_CONDITION,
  NURSING_HOSPITAL_CONDITION,
  SEATED,
  detachedHouse,
  perSqm,
  perSqmFrom,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 동두천시 주차장 설치 및 관리 조례 제11조제3항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 동두천시',
  title: '동두천시 주차장 설치 및 관리 조례',
  serialNo: '2127619',
  promulgationNo: '2628',
  effectiveFrom: '2026-05-06',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2127619',
  article: '제11조제3항, 별표 2',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [NO_EXEMPTION_CONDITION, NURSING_HOSPITAL_CONDITION],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('100'),
      facilityText: '1. 위락시설',
      criteriaText: '○시설면적 100㎡당 1대(시설면적/100㎡)',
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
      excludedUses: [...GENERAL_EXCLUDED, '장례시설'],
      formula: perSqm('150'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원·요양소 및 격리병원은 제외한다), 운동시설(골프장·골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국',
      criteriaText:
        '○시설면적 150㎡당 1대(시설면적/150㎡)\n단,장례식장은 시설면적 80㎡당 1대\n(시설면적/80㎡)',
    },
    {
      key: '제2호-2',
      uses: ['장례시설'],
      formula: perSqm('80'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원·요양소 및 격리병원은 제외한다), 운동시설(골프장·골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국',
      criteriaText:
        '○시설면적 150㎡당 1대(시설면적/150㎡)\n단,장례식장은 시설면적 80㎡당 1대\n(시설면적/80㎡)',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: [
        ...ALL_PUBLIC_NEIGHBORHOOD,
        '다중생활시설',
        '생활숙박시설',
      ],
      formula: perSqm('150'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목은 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '○ 시설면적 150㎡당 1대(시설면적/150㎡)\n단, 고시원은 시설면적 100㎡당 1대로 한다.\n○ 생활형숙박실설은 호실당 1대로 한다.',
    },
    {
      key: '제3호-2',
      uses: ['다중생활시설'],
      formula: perSqm('100'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목은 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '○ 시설면적 150㎡당 1대(시설면적/150㎡)\n단, 고시원은 시설면적 100㎡당 1대로 한다.\n○ 생활형숙박실설은 호실당 1대로 한다.',
    },
    {
      key: '제3호-3',
      uses: ['생활숙박시설'],
      formula: BY_ROOMS,
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목은 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '○ 시설면적 150㎡당 1대(시설면적/150㎡)\n단, 고시원은 시설면적 100㎡당 1대로 한다.\n○ 생활형숙박실설은 호실당 1대로 한다.',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택', '다중주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '○시설면적 50㎡ 초과 150㎡ 이하 : 1대\n○시설면적 150㎡ 초과 : 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수[1+{(시설면적-150㎡)/100㎡}]\n○ 다중주택 : 호당 0.5대로 한다',
    },
    {
      key: '제4호-2',
      uses: ['다중주택'],
      formula: BY_ROOMS,
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '○시설면적 50㎡ 초과 150㎡ 이하 : 1대\n○시설면적 150㎡ 초과 : 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수[1+{(시설면적-150㎡)/100㎡}]\n○ 다중주택 : 호당 0.5대로 한다',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사는 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '○ 전용면적을 기준으로 85㎡이하인 경우 전용면적의 합계를 기준으로 70㎡당 1대, 전용 면적이 85㎡를 초과하는 경우 전용면적의 합계를 기준으로 65㎡당 1대로 한다. 다만, 전체 주차대수가 세대 당 또는 호실당 1대에 미달 되는 경우에는 세대 또는 호실 당 1대 이상이 되도록 하여야 한다. 이 경우 다가구주택 및 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따른다.\n○ 도시형생활주택 중 원룸형 주택은 전용면적 30㎡\n미만인 경우 세대당 0.75대로 한다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○골프장 : 1홀당 10대(홀의 수×10)\n○골프연습장 : 1타석당 1대(타석의 수×1)\n○옥외수영장 : 정원 15명당 1대(정원/15명)\n○관람장 : 정원 100명당 1대(정원/100명)',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqmFrom('350', '10000', '400'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText:
        '○시설면적 350㎡당 1대(시설면적/350㎡)\n단 시설면적 1만㎡이상인 경우\n시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '8. 창고시설',
      criteriaText: '○시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제9호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('300'),
      facilityText: '9. 그 밖의 건축물',
      criteriaText: '○시설면적 300㎡당 1대(시설면적/300㎡)',
    },
  ],
})
