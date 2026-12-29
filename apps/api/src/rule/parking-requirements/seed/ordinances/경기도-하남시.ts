import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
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
} from '@/rule/parking-requirements/seed/standard-parts'

/** 하남시 주차장 조례 제17조제1항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 하남시',
  title: '하남시 주차장 조례',
  serialNo: '1844801',
  promulgationNo: '2192',
  effectiveFrom: '2023-08-04',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1844801',
  article: '제17조제1항, 별표 2',
  managementZones: [],
  reviewConditions: [
    NO_EXEMPTION_CONDITION,
    NURSING_HOSPITAL_CONDITION,
    {
      uses: ['장례시설'],
      note: "조례 별표에 이 용도가 적혀 있지 않습니다. 별표가 옛 용도분류를 쓰고 있을 수 있으므로 '그 밖의 건축물' 기준이 맞는지 확인해야 합니다.",
    },
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('70'),
      facilityText: '1. 위락시설',
      criteriaText: '시설면적 70㎡당 1대 [시설면적 / 70㎡]',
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
        '2. 문화 및 집회시설(관람장은 제외한다), 종교 시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양소 및 격리병원은 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설중 방송국',
      criteriaText: '시설면적 100㎡당 1대 [시설면적 / 100㎡]',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: [...ALL_PUBLIC_NEIGHBORHOOD, '생활숙박시설'],
      formula: perSqm('134'),
      facilityText:
        '3. 제1종 근린생활시설(건축법시행령 별표1 제3호 바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '시설면적 134㎡당 1대 [시설면적 / 134㎡]\n다만, 숙박시설 중 생활숙박시설은 시설면적\n100㎡당 1대로 한다.',
    },
    {
      key: '제3호-2',
      uses: ['생활숙박시설'],
      formula: perSqm('100'),
      facilityText:
        '3. 제1종 근린생활시설(건축법시행령 별표1 제3호 바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '시설면적 134㎡당 1대 [시설면적 / 134㎡]\n다만, 숙박시설 중 생활숙박시설은 시설면적\n100㎡당 1대로 한다.',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '134', '81'),
      facilityText: '4. 단독주택(다가구 주택을 제외한다)',
      criteriaText:
        '․ 시설면적 50㎡ 초과 134㎡ 이하 : 1대\n․ 시설면적이 134㎡ 초과 : 1대에 134㎡를 초과하는\n81㎡ 당 1대를 더한 대수 [1+{(시설면적-134㎡)/81㎡}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사를 제외한다), 업무시설 중 오피스텔, 도시형생활주택 중 소형 주택',
      criteriaText:
        '1.「주택건설 기준 등에 관한 규정」 제27조제1항에\n의하여 산정된 주차대수, 이 경우 다가구주택\n및 오피스텔의 전용면적은 공동주택의 전용면적\n산정방법에 따르되 세대당(가구, 호, 실) 1대에\n미달하는 경우는 1대(다만, 세대당 전용면적이 60\n제곱미터 이하인 경우는 0.7대) 이상으로 한다.\n2. 「주택법 시행령」 제3조제1항에 따른 도시형\n생활주택 중 소형 주택은 1호에도 불구하고 「하남시 주택 조례」 제3조의 기준 이상으로 설치하여야 한다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '골프장 1홀당 10대 [홀의 수 × 10㎡]\n골프연습장 0.7타석당 1대 [타석의 수 × 1.4]\n옥외수영장 정원 15인당 1대 [정원 / 15인]\n관람장 정원 100인당 1대 [정원 / 100인]',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('250'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '시설면적 250㎡당 1대 이상 [시설면적 / 250㎡]',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('300'),
      facilityText: '8. 창고시설',
      criteriaText: '시설면적 300㎡당 1대 이상 [시설면적 / 300㎡]',
    },
    {
      key: '제9호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '9. 기타건축물',
      criteriaText: '시설면적 200㎡당 1대 이상 [시설면적 / 200㎡]',
    },
  ],
})
