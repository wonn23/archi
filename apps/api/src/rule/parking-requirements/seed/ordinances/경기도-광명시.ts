import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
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

/** 광명시 주차장 설치 및 관리 조례 제15조제1항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 광명시',
  title: '광명시 주차장 설치 및 관리 조례',
  serialNo: '2187433',
  promulgationNo: '3438',
  effectiveFrom: '2026-11-16',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2187433',
  article: '제15조제1항, 별표 2',
  managementZones: [],
  reviewConditions: [
    {
      uses: ['단독주택'],
      exceptUses: ['다가구주택'],
      belowSqm: '50.01',
      note: '세대(가구)당 1대에 미달하면 세대(가구)당 1대 이상으로 합니다(별표 2 제4호 단서).',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('67'),
      facilityText: '1. 위락시설',
      criteriaText: 'ㆍ시설면적 67㎡당 1대(시설면적/67㎡)',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: [...SEATED, '정신병원', '요양병원', '격리병원', '오피스텔'],
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원은 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: 'ㆍ시설면적 100㎡당 1대(시설면적/100㎡)',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('134'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」별표 1 제3호 바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText: 'ㆍ시설면적 134㎡당 1대(시설면적/134㎡)',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '100', '75'),
      facilityText: '4. 단독주택(다가구주택을 제외한다)',
      criteriaText:
        'ㆍ시설면적 50㎡초과 100㎡이하 : 1대.\nㆍ시설면적 100㎡초과 : 1대에 100㎡를 초과하는 75㎡당 1대를 더한 대수[1 + {(시설면적 - 100㎡)/75㎡}]\n다만, 주차대수가 세대(가구)당 1대에 미달하는 경우에는 세대(가구)당 1대 이상',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사를 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        'ㆍ「주택건설기준 등에 관한 규정」 제27조제1항에 따라 산정된 주차대수(다가구주택, 오피스텔의 전용면적은 공동주택 전용면적 산정방법을 따른다)로 하되, 주차대수가 세대 당 1대에 미달되는 경우에는 세대당(오피스텔에서 호실별로 구분되는 경우에는 호실 당) 1대 이상으로 한다.\n다만, 원룸형 주택은 세대당 주차대수가 0.9대(세대당 전용 면적이 30제곱미터 미만인 경우에는 0.7대. 소수이하의 끝수는 1대로 본다) 이상으로 한다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        'ㆍ골프장 1홀당 15대(홀의 수 × 15대)\nㆍ골프연습장 1타석당 1.5대(타석의 수 × 1.5대)\nㆍ옥외수영장 정원 10인당 1대(정원/10인)\nㆍ관람장 정원 70인당 1대(정원/70인)',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('233'),
      facilityText: '7. 수련시설, 공장(아파트형제외), 발전시설',
      criteriaText: 'ㆍ시설면적 233㎡당 1대',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('267'),
      facilityText: '8. 창고시설',
      criteriaText: 'ㆍ시설면적 267㎡당 1대',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사', '데이터센터'],
      formula: perSqm('400'),
      facilityText: '9. 학생용 기숙사, 방송통신시설 중 데이터센터',
      criteriaText: 'ㆍ시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제10호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '10. 그 밖의 건축물',
      criteriaText: 'ㆍ시설면적 200㎡당 1대(시설면적/200㎡)',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소ㆍ양수장ㆍ정수장ㆍ대피소ㆍ공중화장실 기타 이와 유사한 시설\n나. 종교시설 중 수도원ㆍ수녀원ㆍ제실 및 사당\n다. 동물 및 식물관련시설(도축장 및 도계장을 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없는 한「건축법 시행령」별표 1의 규정에 의한 시설물에 의하되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축 또는 설치하고자 하는 경우에는 부설주차장을 설치하지 아니할 수 있다.',
    ),
  ],
})
