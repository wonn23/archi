import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_ROOMS,
  BY_SEATS,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  NO_EXEMPTION_CONDITION,
  SEATED,
  detachedHouse,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 과천시 주차장 조례 제14조제1항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 과천시',
  title: '과천시 주차장 조례',
  serialNo: '2160457',
  promulgationNo: '2188',
  effectiveFrom: '2026-08-13',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2160457',
  article: '제14조제1항, 별표 2',
  managementZones: [],
  reviewConditions: [
    {
      zones: ['중심상업지역', '일반상업지역', '근린상업지역', '유통상업지역'],
      note: '2급지의 상업지역은 부설주차장 설치를 별표 2 기준의 50~100%로 제한합니다(조례 제12조).',
    },
    {
      uses: ['동물 및 식물 관련 시설'],
      exceptUses: ['도축장', '도계장'],
      note: '동물 및 식물 관련 시설(도축장·도계장 제외)은 기본적으로 1대 이상을 설치합니다(별표 2 비고 제2호).',
    },
    NO_EXEMPTION_CONDITION,
    {
      uses: ['운수시설'],
      note: "조례 별표에 이 용도가 적혀 있지 않습니다. 별표가 옛 용도분류를 쓰고 있을 수 있으므로 '그 밖의 건축물' 기준이 맞는지 확인해야 합니다.",
    },
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('70'),
      facilityText: '1. 위락시설',
      criteriaText: '시설 면적 70㎡당 1대',
    },
    {
      key: '제2호',
      uses: [
        '문화 및 집회시설',
        '종교시설',
        '판매시설',
        '의료시설',
        '운동시설',
        '업무시설',
        '방송통신시설 방송국',
        '장례시설',
      ],
      excludedUses: [...SEATED, '정신병원', '요양병원', '격리병원', '오피스텔'],
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장 제외), 종교시설, 판매시설, 의료시설(정신병원ㆍ요양병원 및 격리병원 제외), 운동시설(골프장ㆍ골프연습장 및 옥외수영장 제외), 업무시설(오피스텔 제외), 방송통신 시설 중 방송국, 장례식장',
      criteriaText: '시설 면적 100㎡당 1대',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: [...ALL_PUBLIC_NEIGHBORHOOD, '생활숙박시설'],
      formula: perSqm('100'),
      facilityText:
        '3. 제1종 근린생활시설(건축법시행령 별표1 제3호 바목 및 사목 제외), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '시설 면적 100㎡당 1대\n(단, 생활숙박시설의 경우 호실당 1대)',
    },
    {
      key: '제3호-2',
      uses: ['생활숙박시설'],
      formula: BY_ROOMS,
      facilityText:
        '3. 제1종 근린생활시설(건축법시행령 별표1 제3호 바목 및 사목 제외), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '시설 면적 100㎡당 1대\n(단, 생활숙박시설의 경우 호실당 1대)',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '134', '87'),
      facilityText: '4. 단독주택(다가구주택 제외)',
      criteriaText:
        '시설면적 50㎡ 초과 134㎡ 이하는 1대, 시설면적 134㎡ 초과의 경우에는 1대에 134㎡를 초과하는 87㎡당 1대를 더한 대수',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사 제외), 업무시설 중 오피스텔',
      criteriaText:
        '주택의 전용면적의 합계를 기준으로 하여 아래에서 정하는 면적당 대수의 비율로 산정한 주차대수(소수점 이하의 끝수는 이를 1로 본다) 이상의 주차장을 설치하되, 세대당 주차대수가 1대(세대당 전용면적이 60㎡ 이하인 경우에는 0.93대)이상이 되도록 한다. 이 경우 오피스텔의 전용면적은 공동주택의 전용면적 산정 방법을 따른다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '골프장의 경우에는 0.8홀당 10대, 골프연습장의 경우에는 0.8타석당 1대, 옥외수영장의 경우에는 정원 11당 1대, 관람장의 경우에는 정원 80인당 1대',
    },
    {
      key: '제7호',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '7. 기타 건축물',
      criteriaText:
        '시설면적 200㎡당 1대(단, 「산업집적활성화 및 공장설립에 관한 법률」에 따른 아파트형 공장을 제외한 공장의 경우 시설면적 350㎡당 1대)',
    },
    {
      key: '제7호-2',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '7. 기타 건축물',
      criteriaText:
        '시설면적 200㎡당 1대(단, 「산업집적활성화 및 공장설립에 관한 법률」에 따른 아파트형 공장을 제외한 공장의 경우 시설면적 350㎡당 1대)',
    },
  ],
})
