import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
  perSqmFrom,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 고양시 주차장 설치 및 관리 조례 제22조제1항, 별표 7. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 고양시',
  title: '고양시 주차장 설치 및 관리 조례',
  serialNo: '2148065',
  promulgationNo: '3013',
  effectiveFrom: '2026-07-10',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2148065',
  article: '제22조제1항, 별표 7',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      zones: ['중심상업지역', '일반상업지역', '근린상업지역', '유통상업지역'],
      addressPrefixes: ['경기도 고양시 덕양구 성사동'],
      note: '도시재생 혁신지구로 지정된 상업지역은 부설주차장 설치를 제한할 수 있습니다(조례 제22조의2).',
    },
    {
      uses: ['생활숙박시설'],
      note: '생활숙박시설은 면적 기준으로 세대(호실)당 1대가 되지 않으면 세대(호실)당 1대 이상으로 합니다. 호실 수를 확인해야 합니다.',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('67'),
      facilityText: '1. 위락시설',
      criteriaText: 'o 시설면적 67㎡당 1대(시설면적/67㎡)',
    },
    {
      key: '제2호',
      uses: [
        '판매시설',
        '운수시설',
        '의료시설',
        '운동시설',
        '업무시설',
        '방송통신시설 방송국',
        '장례시설',
      ],
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원을 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장을 제외한다), 업무시설(외국공관 및 오피스텔을 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText:
        'o 시설면적 100㎡당 1대(시설면적/100㎡)\n단, 문화 및 집회시설(관람장을 제외한다), 종교시설의 경우 75㎡당 1대(시설면적/75㎡)',
    },
    {
      key: '제2호-2',
      uses: ['문화 및 집회시설', '종교시설'],
      excludedUses: ['관람장'],
      formula: perSqm('75'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원을 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장을 제외한다), 업무시설(외국공관 및 오피스텔을 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText:
        'o 시설면적 100㎡당 1대(시설면적/100㎡)\n단, 문화 및 집회시설(관람장을 제외한다), 종교시설의 경우 75㎡당 1대(시설면적/75㎡)',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('134'),
      facilityText:
        '3. 제1종 근린생활시설(건축법시행령 별표 1 제3호 바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        'o 시설면적 134㎡당 1대(시설면적/134㎡). 다만, 숙박시설 중 생활숙박시설의 경우 주차대수가 세대당 또는 호실당 1대가 되지 않는 경우에는 세대당 또는 호실당 1대 이상으로 한다.',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '100', '87'),
      facilityText: '4. 단독주택(다가구주택을 제외한다)',
      criteriaText:
        'o 시설면적 50㎡ 초과 100㎡ 이하 : 1대\no 시설면적 100㎡ 초과 : 1대에 100㎡를 초과하는 87㎡당 1대를 더한 대수[1+{(시설면적 - 100㎡)/87㎡}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사를 제외한다), 업무시설중 오피스텔',
      criteriaText:
        'o 「주택건설기준 등에 관한 규정」 제27조제1항에 따라 산정된 주차대수로 하되, 전체 주차대수가 세대당 또는 호실당 1대에 미달하는 경우에는 세대당 또는 호실당 1대 이상으로 한다. 이 경우 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따른다.\n다만, 「도시재생 활성화 및 지원에 관한 특별법」상 도시재생활성화지역 내에서 「빈집 및 소규모주택 정비에 관한 특례법」에 따른 소규모주택정비사업을 추진하는 경우에는 「주택건설기준 등에 관한 규정」 제27조제1항에 따라 산정된 주차대수를 따른다.\no 「주택법 시행령」 제10조에 따른 도시형 생활주택(단지형 연립주택 또는 단지형 다세대주택 중 주택으로 쓰는 층수를 5개층까지 건축하는 경우는 제외한다)은 세대당 주차대수가 1대(세대당 전용면적이 30제곱미터 이상 60제곱미터 이하인 경우에는 0.9대, 세대당 전용면적이 30제곱미터 미만인 경우에는 0.6대)이상이 되도록 주차장을 설치하고, 공공주택사업자에게 매도하기로 약정을 체결한 주택은 「공공주택 특별법」 제43조 및 같은 법 시행령 제37조에서 정하는 바에 따른다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        'o 골프장 : 1홀당 15대(홀의 수 × 15)\no 골프연습장 : 1타석당 1대(타석의 수 × 1)\no 옥외수영장 : 정원 15인당 1대(정원/15인)\no 관람장 : 정원 100인당 1대(정원/100인)',
    },
    {
      key: '제7호',
      uses: ['수련시설', '발전시설'],
      formula: perSqm('250'),
      facilityText: '7. 수련시설, 공장 (아파트형 공장은 제외한다), 발전시설',
      criteriaText:
        'o 수련시설, 발전시설, 시설면적 1만㎡ 미만의 공장 : 시설면적 250㎡당 1대(시설면적/250㎡)\no 시설면적 1만㎡ 이상의 공장 : 시설면적 350㎡당 1대(시설면적/350㎡)',
    },
    {
      key: '제7호-2',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqmFrom('250', '10000', '350'),
      facilityText: '7. 수련시설, 공장 (아파트형 공장은 제외한다), 발전시설',
      criteriaText:
        'o 수련시설, 발전시설, 시설면적 1만㎡ 미만의 공장 : 시설면적 250㎡당 1대(시설면적/250㎡)\no 시설면적 1만㎡ 이상의 공장 : 시설면적 350㎡당 1대(시설면적/350㎡)',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('300'),
      facilityText: '8. 창고시설',
      criteriaText: 'o 시설면적 300㎡당 1대(시설면적/300㎡)',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '9. 그 밖의 건축물',
      criteriaText:
        'o 학생용 기숙사 : 시설면적 400㎡당 1대\no 방송통신시설 중 데이터센터 : 시설면적 200㎡당 1대\no 그 밖의 건축물 : 시설면적 200㎡당 1대(시설면적/200㎡). 단, 가설건축물 중 주택전시장은 시설면적 75㎡당 1대',
    },
    {
      key: '제9호-2',
      uses: ['데이터센터'],
      formula: perSqm('200'),
      facilityText: '9. 그 밖의 건축물',
      criteriaText:
        'o 학생용 기숙사 : 시설면적 400㎡당 1대\no 방송통신시설 중 데이터센터 : 시설면적 200㎡당 1대\no 그 밖의 건축물 : 시설면적 200㎡당 1대(시설면적/200㎡). 단, 가설건축물 중 주택전시장은 시설면적 75㎡당 1대',
    },
    {
      key: '제9호-3',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '9. 그 밖의 건축물',
      criteriaText:
        'o 학생용 기숙사 : 시설면적 400㎡당 1대\no 방송통신시설 중 데이터센터 : 시설면적 200㎡당 1대\no 그 밖의 건축물 : 시설면적 200㎡당 1대(시설면적/200㎡). 단, 가설건축물 중 주택전시장은 시설면적 75㎡당 1대',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소·양수장·정수장·대피소·공중화장실, 그 밖의 이와 유사한 시설\n나. 종교시설 중 수도원·수녀원·제실 및 사당\n다. 동물 및 식물관련시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없는 한 「건축법 시행령」 별표 1에 따른 시설물에 의하되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축 또는 설치하려는 경우에는 부설주차장을 설치하지 아니할 수 있다.',
    ),
  ],
})
