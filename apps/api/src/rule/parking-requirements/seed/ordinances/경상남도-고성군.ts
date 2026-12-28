import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  INDUSTRIAL,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  NURSING_HOSPITAL_CONDITION,
  PUBLIC_NEIGHBORHOOD,
  SEATED,
  detachedHouse,
  fromDecree,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 고성군 주차장 조례 제12조, 별표 5. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경상남도 고성군',
  title: '고성군 주차장 조례',
  serialNo: '1940583',
  promulgationNo: '2890',
  effectiveFrom: '2024-06-25',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1940583',
  article: '제12조, 별표 5',
  managementZones: [],
  reviewConditions: [MONASTERY_CONDITION, NURSING_HOSPITAL_CONDITION],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('100'),
      facilityText: '1. 위락시설',
      criteriaText: '○시설면적 100㎡당 1대 (시설면적 /100㎡)',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('150'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정 신병원․요양소 및 격리병원은 제외한다), 운 동시설(골프장․ 골프연습장 및 옥외수영장 은 제외한다), 업무시설(외국 공관 및 오피 스텔은 제외한다), 방송통신 시설 중 방송 국, 장례식장',
      criteriaText: '○시설면적 150㎡당 1대(시설면적 /150㎡)',
    },
    {
      key: '제3호',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
      excludedUses: PUBLIC_NEIGHBORHOOD,
      formula: perSqm('200'),
      facilityText:
        '3. 제1종 근린생활시설[건축법시행령 별표1 제3호 바목 및 사목(공중화장실, 대피소, 지 역아동센터는 제외한다)은 제외한다, 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '○시설면적 200㎡당 1대(시설면적 /200㎡)\n다만, 숙박시설은 100㎡당 1대',
    },
    {
      key: '제3호-2',
      uses: ['숙박시설'],
      formula: perSqm('100'),
      facilityText:
        '3. 제1종 근린생활시설[건축법시행령 별표1 제3호 바목 및 사목(공중화장실, 대피소, 지 역아동센터는 제외한다)은 제외한다, 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '○시설면적 200㎡당 1대(시설면적 /200㎡)\n다만, 숙박시설은 100㎡당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구 주택은 제외한다)',
      criteriaText:
        '○시설면적 50㎡ 초과 150㎡이하 : 1대\n○시설면적 150㎡ 초과 : 1대에 150㎡를 초과 하는 100㎡당 1대를 더한 대수[1+{(시설면적 - 150㎡)/100㎡}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사는 제외한다), 업무시설중 오피스텔',
      criteriaText:
        '○시설면적이 90㎡당 1대 다만, 전 주차대 수가 세대당(호) 1대에 미달될 경우에는 세대당 1대 이상',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○골프장 : 1홀당 10대(홀의 수 ×10)\n○골프연습장 : 1타석당 1대(타석의 수 × 1)\n○옥외수영장 : 정원 15인당 1대(정원/15인)\n○관람장 : 정원 100인당 1대(정원/100인)',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '○시설면적 350㎡당 1대(시설면적/350㎡)',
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
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '9. 학생용 기숙사',
      criteriaText: '○시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제10호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('300'),
      facilityText: '10. 그 밖의 건축물',
      criteriaText: '○시설면적 300㎡당 1대(시설면적/300㎡)',
    },
    ...fromDecree('제12조', {keys: ['비고 제1호']}),
  ],
})
