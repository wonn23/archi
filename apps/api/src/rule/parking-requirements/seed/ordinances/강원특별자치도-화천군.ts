import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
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

/** 화천군 주차장 설치 및 관리 조례 제17조제2항, 별표 5. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '강원특별자치도 화천군',
  title: '화천군 주차장 설치 및 관리 조례',
  serialNo: '2169503',
  promulgationNo: '2958',
  effectiveFrom: '2026-09-21',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2169503',
  article: '제17조제2항, 별표 5',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['창고시설', '동물 및 식물 관련 시설'],
      zones: ALL_MANAGEMENT_ZONES,
      note: '관리지역의 농축업과 직접 관련된 시설은 부설주차장을 설치하지 않을 수 있습니다(조례 제17조제1항 단서). 해당하는 시설인지 확인해야 합니다.',
    },
    MONASTERY_CONDITION,
    NURSING_HOSPITAL_CONDITION,
    {
      uses: ['종교시설', '운수시설', '장례시설'],
      note: "조례 별표에 이 용도가 적혀 있지 않습니다. 별표가 옛 용도분류를 쓰고 있을 수 있으므로 '그 밖의 건축물' 기준이 맞는지 확인해야 합니다.",
    },
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('100'),
      facilityText: '1.위락시설',
      criteriaText: '○시설면적 100㎡당 1대(시설면적/100㎡)',
    },
    {
      key: '제2호',
      uses: [
        '문화 및 집회시설',
        '의료시설',
        '운동시설',
        '업무시설',
        '판매시설',
        '방송통신시설 방송국',
      ],
      excludedUses: [...SEATED, '정신병원', '요양병원', '격리병원', '오피스텔'],
      formula: perSqm('150'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다),판매 및 영업시설, 의료시설(정신병원․요양소 및 격리병원을 제외한다), 운동시설(골프장․골프연습장 및 옥외수영장을 제외한다), 업무시설(오피스텔을 제외한다), 공 공용시설중 방송국',
      criteriaText: '○시설면적 150㎡당 1대(시설면적/150㎡)',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('200'),
      facilityText:
        '3. 제1종 근린생활시설(건축법시행령 별표 1 제3호바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText: '○시설면적 200㎡당 1대(시설면적/200㎡)',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('75', '150', '100'),
      facilityText: '4. 단독주택(다가구주택을 제외한다)',
      criteriaText:
        '○시설면적 75㎡ 초과 150㎡ 이하 : 1대\n○시설면적 150㎡ 초과 : 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수[1＋{(시설면적-150㎡)/100㎡}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택 공동주택(기숙사를 제외한다), 업무시설중 오피스텔',
      criteriaText:
        '○주택건설기준등에관한규정 제27조제1항의 규정에 의하여 산정된 주차대수. 이 경우 오피스텔의 전용면적은 공동주택의 전용면적 산정방법에 따른다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○골프장 : 1홀당 10대(홀의수 × 10)\n○골프연습장 : 1타석당 1대(타석의 수× 1)\n○옥외수영장 : 정원 15인당 1대(정원/15인)\n○관람장 : 정원 100인당 1대 (정원/100인)',
    },
    {
      key: '제7호',
      uses: ['수련시설', '발전시설'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다.), 발전시설',
      criteriaText:
        '○시설면적 350㎡당 1대(시설면적/350㎡)\n(다만, 1만㎡이상인 공장 : 525㎡당 1대)',
    },
    {
      key: '제7호-2',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqmFrom('350', '10000', '525'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다.), 발전시설',
      criteriaText:
        '○시설면적 350㎡당 1대(시설면적/350㎡)\n(다만, 1만㎡이상인 공장 : 525㎡당 1대)',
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
      facilityText: '9. 학생용기숙사',
      criteriaText: '○시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제10호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('300'),
      facilityText: '10. 기타 건축물',
      criteriaText: '○시설면적 300㎡당 1대(시설면적/300㎡)',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소ㆍ양수장ㆍ정수장ㆍ대피소ㆍ공중화장실, 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원ㆍ수녀원ㆍ제실(祭室) 및 사당\n다. 동물 및 식물 관련 시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없으면 「건축법 시행령」 별표 1에 따르되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축하거나 설치하려는 경우에는 부설주차장을 설치하지 않을 수 있다.',
    ),
  ],
})
