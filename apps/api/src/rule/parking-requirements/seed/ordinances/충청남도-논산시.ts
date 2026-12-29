import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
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

/** 논산시 주차장 설치 및 사용료 징수 조례 제13조, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '충청남도 논산시',
  title: '논산시 주차장 설치 및 사용료 징수 조례',
  serialNo: '2095523',
  promulgationNo: '2003',
  effectiveFrom: '2025-12-22',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2095523',
  article: '제13조, 별표 2',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [MONASTERY_CONDITION],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('50'),
      facilityText: '1. 위락시설',
      criteriaText: '○ 시설면적 50㎡당 1대',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('75'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설 (정신병원․요양병원 및 격리병원은 제외한다), 운동시설(골프장․골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '○ 시설면적 75㎡당 1대',
    },
    {
      key: '제3호',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('135'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목은 제외한다), 제2종 근린 생활시설, 숙박시설',
      criteriaText: '○ 시설면적 135㎡당 1대\n※단, 숙박시설은 100㎡당 1대',
    },
    {
      key: '제3호-2',
      uses: ['숙박시설'],
      formula: perSqm('100'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목은 제외한다), 제2종 근린 생활시설, 숙박시설',
      criteriaText: '○ 시설면적 135㎡당 1대\n※단, 숙박시설은 100㎡당 1대',
    },
    {
      key: '제4호',
      region: '도시지역',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '75', '100'),
      facilityText:
        '4. 단독주택(다가구주택 및 관리지역안의 「건축법 시행령」 별표 1제1호가목은 제외한다)',
      criteriaText:
        '○ 시설면적 50㎡초과 75㎡이하 : 1대\n○ 시설면적 75㎡초과 : 1대에 75㎡ 초과\n하는 100㎡당 1대를 더한 대수',
    },
    {
      key: '제5호',
      region: '관리지역',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('150', '200', '120'),
      facilityText:
        '5. 단독주택(관리지역안의 「건축법 시행령」 별표 1제1호가목)',
      criteriaText:
        '○ 시설면적 150㎡초과 200㎡이하 : 1대\n○ 시설면적 200㎡초과 : 1대에 200㎡를 초과하는 120㎡당 1대를 더한 대수',
    },
    {
      key: '제6호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '6. 다가구주택, 공동주택(기숙사는 제외한다.) 업무시설 중 오피스텔',
      criteriaText:
        '○ 세대당 전용면적을 기준으로\n- 전용면적 60㎡이하 : 0.7대 이상\n- 전용면적 60㎡초과 85㎡이하 : 1.2대\n- 전용면적 85㎡초과 : 세대당 1.5대\n※ 도시형생활주택(원룸형주택) 건설시\n준주거지역, 상업지역에서 전용면적\n60㎡당 1대이상',
    },
    {
      key: '제7호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '7. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장 : 1홀당 15대\n○ 골프연습장 : 1타석당 1.5대\n○ 옥외수영장 : 정원8인당 1대\n○ 관람장 : 정원100인당 2대',
    },
    {
      key: '제8호',
      uses: ['발전시설', '창고시설'],
      formula: perSqm('400'),
      facilityText:
        '8. 수련시설, 발전시설, 창고시설, 공장 (아파트형은 제외한다)',
      criteriaText:
        '○ 발전시설, 창고시설, 시설면적 1만㎡미만\n인 공장 : 시설면적 400㎡당 1대\n○ 시설면적1만㎡이상인 공장 : 시설면적 500㎡당 1대\n※ 단, 수련시설은 200㎡당 1대',
    },
    {
      key: '제8호-2',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqmFrom('400', '10000', '500'),
      facilityText:
        '8. 수련시설, 발전시설, 창고시설, 공장 (아파트형은 제외한다)',
      criteriaText:
        '○ 발전시설, 창고시설, 시설면적 1만㎡미만\n인 공장 : 시설면적 400㎡당 1대\n○ 시설면적1만㎡이상인 공장 : 시설면적 500㎡당 1대\n※ 단, 수련시설은 200㎡당 1대',
    },
    {
      key: '제8호-3',
      uses: ['수련시설'],
      formula: perSqm('200'),
      facilityText:
        '8. 수련시설, 발전시설, 창고시설, 공장 (아파트형은 제외한다)',
      criteriaText:
        '○ 발전시설, 창고시설, 시설면적 1만㎡미만\n인 공장 : 시설면적 400㎡당 1대\n○ 시설면적1만㎡이상인 공장 : 시설면적 500㎡당 1대\n※ 단, 수련시설은 200㎡당 1대',
    },
    {
      key: '제9호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '9. 그 밖의 건축물',
      criteriaText: '○ 시설면적 200㎡당 1대',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소․양수장․정수장․대피소․공중화장실 그 밖의 이와 유사한 시설\n나. 종교시설 중 수도원․수녀원․제실 및 사당\n다. 동물 및 식물관련시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없는 한 건축법시행령 별표1의 규정에 의한 시설물에 의하되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축 또는 설치하고자 하는 경우에는 부설주차장을 설치하지 아니할 수 있다.',
    ),
  ],
})
