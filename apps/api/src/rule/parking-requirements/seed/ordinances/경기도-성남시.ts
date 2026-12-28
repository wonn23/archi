import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  INDUSTRIAL,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 성남시 주차장 설치 및 관리 운영에 관한 조례 제20조제1항, 별표 3. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 성남시',
  title: '성남시 주차장 설치 및 관리 운영에 관한 조례',
  serialNo: '2170951',
  promulgationNo: '4416',
  effectiveFrom: '2026-09-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2170951',
  article: '제20조제1항, 별표 3',
  managementZones: [],
  reviewConditions: [
    {
      uses: ['위락시설'],
      note: '지구단위계획구역이면 시설면적 70㎡당 1대입니다(별표 3 제1호).',
    },
    {
      uses: ['단독주택'],
      exceptUses: ['다가구주택'],
      note: '일단의 주택지조성사업에 의한 대지는 기준이 다릅니다(별표 3 제4호: 140㎡당 1대, 접한 도로가 4m 미만이면 180㎡당 1대).',
    },
    MONASTERY_CONDITION,
    {
      uses: ['장례시설'],
      note: "조례 별표에 이 용도가 적혀 있지 않습니다. 별표가 옛 용도분류를 쓰고 있을 수 있으므로 '그 밖의 건축물' 기준이 맞는지 확인해야 합니다.",
    },
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('100'),
      facilityText: '1. 위락시설',
      criteriaText: '◦시설면적 100㎡당 1대\n(시설면적/100㎡)',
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
      excludedUses: [...SEATED, '정신병원', '요양병원', '격리병원', '오피스텔'],
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설 (관람장을 제외한다), 종교시설,판매시설, 운수시설, 의료시설 (정신병원ㆍ요양병원 및 격리병원을 제외한다), 운동시설(골프장ㆍ골프 연습장 및 옥외수영장을 제외한다), 업무시설, (오피스텔을 제외한다), 방송통신시설 중 방송국',
      criteriaText: '◦시설면적 100㎡당 1대\n(시설면적/100㎡)',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('135'),
      facilityText:
        '3. 제1종 근린생활시설 (건축법시행령 별표 1 제3호 바목 및 사목을 제외한다), 제2종 근린 생활시설, 숙박시설',
      criteriaText: '◦시설면적 135㎡당 1대\n(시설면적/135㎡)',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택을 제외한다)',
      criteriaText:
        '◦시설면적 50㎡ 초과\n150㎡ 이하 : 1대\n◦시설면적 150㎡ 초과 : 1\n대에 150㎡를 초과하는\n100㎡당 1대를 더한 대수\n[1+{(시설면적-150㎡)/\n100㎡}]\n◦도시계획법에 의한 일단\n의 주택지조성 사업에 의\n한 대지는 시설면적 140\n㎡당 1대(시설면적/140\n㎡). 단, 접한 도로가 폭\n4미터 미만인 대지의\n경우에는 시설면적 180㎡\n당 1대(시설면적/180㎡)',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택 (기숙사를 제외한다), 업무시설중 오피스텔',
      criteriaText:
        '◦주택건설기준등에관한규정\n제27조제1항의 규정에\n의하여 산정된 주차대수\n또는 세대당 1대로 산정한\n대수중 많은 대수. 이 경우 오피스텔의 전용면적은\n공동주택의 전용면적\n산정방법을 따른다.\n◦도시계획법에 의한 일단의\n주택지조성사업에 의한\n대지내 다가구주택은 시설\n면적 140㎡당 1대(시설\n면적/140㎡) 또는 1가구당\n0.7대로 산정한 대수중\n많은 대수. 단, 접한 도로가 폭\n4미터미만인 대지의 경우에는\n시설면적 180㎡당 1대(시설\n면적/180㎡)',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '◦골프장 : 1홀당 10대\n(홀의수× 10)\n◦골프연습장 : 1타석당 1대\n(타석의수 × 1)\n◦옥외수영장 : 정원 15인당\n1대(정원/15인)\n◦관람장 : 정원 100인당\n1대(정원/100인)',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '7. 수련시설,공장 (아파트형은 제외 한다), 발전시설',
      criteriaText: '◦시설면적 350㎡당 1대\n(시설면적/350㎡)',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('300'),
      facilityText: '8. 창고시설',
      criteriaText: '◦시설면적 300㎡당 1대\n(시설면적/300㎡)',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '9. 학생용 기숙사',
      criteriaText: '◦시설면적 400㎡당 1대\n(시설면적/400㎡)',
    },
    {
      key: '제10호',
      uses: ['데이터센터'],
      formula: perSqm('400'),
      facilityText: '10. 방송통신시설 중 데이터센터',
      criteriaText: '◦시설면적 400㎡당 1대\n(시설면적/400㎡)',
    },
    {
      key: '제11호',
      uses: ['하수처리시설'],
      formula: perSqm('300'),
      facilityText: '11. 그 밖의 건축물',
      criteriaText:
        '◦하수 등 처리시설: 시설면적 300㎡당 1대(시설면적/300㎡)\n◦하수 등 처리시설을 제외한 그 밖의 건축물: 시설면적 200㎡당 1대(시설면적/200㎡)',
    },
    {
      key: '제11호-2',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '11. 그 밖의 건축물',
      criteriaText:
        '◦하수 등 처리시설: 시설면적 300㎡당 1대(시설면적/300㎡)\n◦하수 등 처리시설을 제외한 그 밖의 건축물: 시설면적 200㎡당 1대(시설면적/200㎡)',
    },
    exemption(
      '가. 제1종 근린생활시설중 변전소ㆍ양수장ㆍ정수장ㆍ대피소ㆍ공중화장실 기타 이와 유사한 시설\n나. 종교시설 중 수도원ㆍ수녀원ㆍ제실 및 사당\n다. 동물 및 식물관련시설(도축장 및 도계장을 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없으면 건축법시행령 별표 1의 규정에 의하되, 다음 각목의 어느 하나에 해당되는 시설물을 건축 또는 설치하고자 하는 경우에는 부설주차장을 설치하지 아니할 수 있다.',
    ),
  ],
})
