import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
  perSqmFrom,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 공주시 주차장 조례 제13조제1항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '충청남도 공주시',
  title: '공주시 주차장 조례',
  serialNo: '2194639',
  promulgationNo: '2011',
  effectiveFrom: '2026-12-15',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2194639',
  article: '제13조제1항, 별표 2',
  managementZones: [],
  reviewConditions: [MONASTERY_CONDITION],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('80'),
      facilityText: '1. 위락시설',
      criteriaText: '○ 시설면적 80㎡당 1대',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('110'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원은 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장을 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '○ 시설면적 110㎡당 1대',
    },
    {
      key: '제3호',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('150'),
      facilityText:
        '3. 제1종 근린생활시설(건축법 시행령 별표 1 제3호바목 및 사목을 제외한다), 제2종 근린생활시설',
      criteriaText: '○ 시설면적 150㎡당 1대',
    },
    {
      key: '제4호',
      uses: ['숙박시설'],
      formula: perSqm('100'),
      facilityText: '4. 숙박시설',
      criteriaText: '○ 시설면적 100㎡당 1대',
    },
    {
      key: '제5호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '5. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장 : 1홀당 10대\n○ 골프연습장 : 1타석당 1대\n○ 옥외수영장 : 정원 12명당 1대\n○ 관람장 : 정원 80명당 1대',
    },
    {
      key: '제6호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('85', '135', '85'),
      facilityText: '6. 단독주택(다가구주택을 제외한다)',
      criteriaText:
        '○ 시설면적 85㎡초 과 135㎡ 이하: 1대\n○ 시설면적 135㎡ 초과: 1대에 135㎡를\n초과하는 85㎡당 1대를 더한 대수',
    },
    {
      key: '제7호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '7. 다가구주택, 공동주택(기숙사를 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '[전용면적 30㎡ 미만]\n○ 0.5대 이상\n[전용면적 30㎡ 이상 ~ 60㎡ 미만]\n○ 시설면적 85㎡당 1대 이상\n○ 다만, 전 주차대수가 세대 또는 가구\nㆍ실당 1대에 미달되는 경우에는\n세대 또는 가구ㆍ실당 1대 이상\n[전용면적 60㎡ 이상 ~ 85㎡ 미만]\n○ 시설면적 85㎡당 1.2대 이상\n○ 다만, 전 주차대수가 세대 또는 가구\nㆍ실당 1.2대에 미달되는 경우에는\n세대 또는 가구ㆍ실당 1.2대 이상\n[전용면적 85㎡ 이상 ~ 100㎡ 미만]\n○ 시설면적 75㎡당 1.3대 이상\n○ 다만, 전 주차대수가 세대 또는 가구\nㆍ실당 1.3대에 미달되는 경우에는\n세대 또는 가구ㆍ실당 1.3대 이상\n[전용면적 100㎡ 이상 ~ 130㎡ 미만]\n○ 시설면적 75㎡당 1.4대 이상\n○ 다만, 전 주차대수가 세대 또는 가구\nㆍ실당 1.4대에 미달되는 경우에는\n세대 또는 가구ㆍ실당 1.4대 이상\n[전용면적 130㎡ 이상]\n○ 시설면적 75㎡당 1.5대 이상\n○ 다만, 전 주차대수가 세대 또는 가구\nㆍ실당 1.5대에 미달되는 경우에는\n세대 또는 가구ㆍ실당 1.5대 이상',
    },
    {
      key: '제8호',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqmFrom('350', '10000', '525'),
      facilityText: '8. 공장(아파트형은 제외한다)',
      criteriaText:
        '❍ 시설면적 350㎡당 1대\n(다만, 연면적 1만㎡ 이상인 건축물은 525㎡당 1대로 한다)',
    },
    {
      key: '제9호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '9. 창고시설',
      criteriaText: '○ 시설면적 400㎡당 1대',
    },
    {
      key: '제10호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('250'),
      facilityText: '10. 그 밖의 건축물',
      criteriaText: '○ 시설면적 250㎡당 1대',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소ㆍ양수장ㆍ정수장ㆍ대피소ㆍ공중화장실 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원ㆍ수녀원ㆍ제실 및 사당\n다. 동물 및 식물 관련 시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없으면「건축법 시행령」 별표 1에 따르되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축하거나 설치하려는 경우에는 부설주차장을 설치하지 않을 수 있다.',
    ),
  ],
})
