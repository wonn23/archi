import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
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

/** 창원시 주차장 설치 및 관리 조례 제14조제1항, 별표 6. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경상남도 창원시',
  title: '창원시 주차장 설치 및 관리 조례',
  serialNo: '2179193',
  promulgationNo: '2355',
  effectiveFrom: '2026-10-15',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2179193',
  article: '제14조제1항, 별표 6',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['단독주택'],
      exceptUses: ['다가구주택'],
      zones: ALL_MANAGEMENT_ZONES,
      note: '관리지역의 단독주택은 부설주차장을 설치하지 않아도 됩니다(조례 제14조제2항).',
    },
    {
      uses: ['창고시설', '동물 및 식물 관련 시설'],
      zones: ALL_MANAGEMENT_ZONES,
      note: '관리지역의 농업용 시설은 부설주차장을 설치하지 않을 수 있습니다(조례 제14조제2항). 해당하는 시설인지 확인해야 합니다.',
    },
    {
      uses: ['위락시설'],
      zones: ['중심상업지역', '일반상업지역', '근린상업지역', '유통상업지역'],
      note: '중심상업지역과 성산구 용호동·상남동의 상업지역은 80㎡당 1대입니다(별표 6 제1호).',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('100'),
      facilityText: '1. 위락시설',
      criteriaText:
        '○ 시설면적 100㎡당 1대(중심상업지역, 성산구 용호동 및 상남동 상업지역의 경우는 80㎡당 1대)',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: [...GENERAL_EXCLUDED, '집회장'],
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원은 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText:
        '○ 시설면적 100㎡당 1대(문화 및 집회시설 중 집회장의 경우는 75㎡당 1대)',
    },
    {
      key: '제2호-2',
      uses: ['집회장'],
      formula: perSqm('75'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원은 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText:
        '○ 시설면적 100㎡당 1대(문화 및 집회시설 중 집회장의 경우는 75㎡당 1대)',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('100'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목은 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText: '○ 시설면적 100㎡당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '○ 시설면적 50㎡ 초과 150㎡ 이하: 1대\n○ 시설면적 150㎡ 초과: 1대에 150㎡를 초과 하는 100㎡당 1대를 더한 대수[1+{(시설면적-150㎡)/100㎡}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사는 제외 한다), 업무시설 중 오피스텔',
      criteriaText:
        '○ 「주택건설기준 등에 관한 규정」제27조제1항제1호에 따른 산정된 주차대수로 하되, 주차대수가 세대당 1대에 미달되는 경우에는 세대당(오피스텔은 호실당) 1대 이상으로 한다. 이 경우 다가구주택 및 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따른다. [다만, 창원국가산업단지(전용면적 30㎡ 이하인 오피스텔만 해당한다)에서는「주택건설기준 등에 관한 규정」제27조제1항제1호에 따라 산정한 대수로 한다]\n○ 「주택건설기준 등에 관한 규정」제27조제1항제2호에 따른 도시형 생활주택 중 원룸형 주택의 경우 세대당 0.7대 이상의 주차장을 설치하여야 한다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장․골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장: 1홀당 10대\n○ 골프연습장: 1타석당 1대\n○ 옥외수영장: 정원 15명당 1대\n○ 관람장: 정원 100명당 1대',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '○ 시설면적 350㎡당 1대',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '8. 창고시설',
      criteriaText: '○ 시설면적 400㎡당 1대',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '9. 학생용 기숙사',
      criteriaText: '○ 시설면적 400㎡당 1대',
    },
    {
      key: '제10호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('300'),
      facilityText: '10. 그 밖의 건축물',
      criteriaText: '○ 시설면적 300㎡당 1대',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소ㆍ양수장ㆍ정수장ㆍ대피소ㆍ공중화장실 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원ㆍ수녀원ㆍ제실(祭室) 및 사당\n다. 동물 및 식물 관련 시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없으면 「건축법 시행령」 별표 1에 따르되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축하거나 설치하려는 경우에는 부설주차장을 설치하지 않을 수 있다.',
    ),
  ],
})
