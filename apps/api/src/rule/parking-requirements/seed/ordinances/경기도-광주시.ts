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
  NURSING_HOSPITAL_CONDITION,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
  perSqmFrom,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 광주시 주차장 설치 및 관리 조례 제22조제2항, 별표 4. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 광주시',
  title: '광주시 주차장 설치 및 관리 조례',
  serialNo: '2199703',
  promulgationNo: '1818',
  effectiveFrom: '2026-12-21',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2199703',
  article: '제22조제2항, 별표 4',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [MONASTERY_CONDITION, NURSING_HOSPITAL_CONDITION],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('70'),
      facilityText: '1. 위락시설',
      criteriaText: '시설면적 70㎡당 1대(시설면적/70㎡)',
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
      excludedUses: [...GENERAL_EXCLUDED, '장례시설', '예식장'],
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설 (정신병원ㆍ요양소 및 격리병원은 제외 한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(외국 공관 및 오피스텔은 제외한다), 방송통 신시설 중 방송국',
      criteriaText:
        '시설면적 100㎡당 1대(시설면적/100㎡) 다만, 장례식장 및 예식장은 시설면적 75㎡당 1대(시설면적/75㎡)',
    },
    {
      key: '제2호-2',
      uses: ['장례시설', '예식장'],
      formula: perSqm('75'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설 (정신병원ㆍ요양소 및 격리병원은 제외 한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(외국 공관 및 오피스텔은 제외한다), 방송통 신시설 중 방송국',
      criteriaText:
        '시설면적 100㎡당 1대(시설면적/100㎡) 다만, 장례식장 및 예식장은 시설면적 75㎡당 1대(시설면적/75㎡)',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('135'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호 바목 및 사목을 제외한다), 제2종 근린 생활시설, 숙박시설',
      criteriaText: '시설면적 135㎡당 1대(시설면적/135㎡)',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택을 제외한다)',
      criteriaText:
        '시설면적 50㎡초과 150㎡이하 : 1대\n시설면적 150㎡ 초과 : 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수〔1+〈(시설면적-150㎡)/100㎡〉〕',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사를 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '「주택건설기준 등에 관한 규정」 제27조제1항에 따라 산정된 주차대수(다가구주택, 오피스텔의 전용면적은 공동주택 전용면적 산정방법을 따른다.)로 하되, 주차대수가 세대 당 1대에 미달되는 경우에는 세대당(오피스텔에서 호실별로 구분되는 경우에는 호실 당) 1대 이상으로 한다.\n다만,「주택법 시행령」 제10조제1항제1호에 따른 원룸형 주택은 세대당 주차대수 0.7대(세대당 전용면적이 30제곱미터 미만인 경우 0.6대) 이상으로 한다.',
    },
    {
      key: '제7호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '7. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '골프장은 1홀당 15대(홀의 수×15)\n골프연습장은 1타석당 1대(타석의 수×1)\n옥외수영장은 정원10인당 1대(정원/10인)\n관람장은 정원67인당 1대(정원/67인)',
    },
    {
      key: '제8호',
      uses: ['수련시설', '발전시설'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('250'),
      facilityText: '8. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText:
        '시설면적 250㎡당 1대(시설면적/250㎡)\n다만, 시설면적이 10,000㎡이상 공장을 건축하는 경우 시설면적 400㎡당 1대',
    },
    {
      key: '제8호-2',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqmFrom('250', '10000', '400'),
      facilityText: '8. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText:
        '시설면적 250㎡당 1대(시설면적/250㎡)\n다만, 시설면적이 10,000㎡이상 공장을 건축하는 경우 시설면적 400㎡당 1대',
    },
    {
      key: '제9호',
      uses: ['창고시설'],
      formula: perSqm('300'),
      facilityText: '9. 창고시설',
      criteriaText: '시설면적 300㎡당 1대(시설면적/300㎡)',
    },
    {
      key: '제10호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '10. 학생용 기숙사',
      criteriaText: '시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제11호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '11. 그 밖의 건축물',
      criteriaText: '시설면적 200㎡당 1대(시설면적/200㎡)',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소ㆍ양수장ㆍ정수장ㆍ대피소ㆍ공중화장실, 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원ㆍ수녀원ㆍ제실(祭室) 및 사당\n다. 동물 및 식물 관련 시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없는 한「건축법 시행령」 별표 1에 따르되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축하거나 설치하려는 경우에는 부설주차장을 설치하지 않을 수 있다.',
    ),
  ],
})
