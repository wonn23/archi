import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  MONASTERY_CONDITION,
  NEIGHBORHOOD_AND_LODGING,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 천안시 주차장 조례 제11조제1항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '충청남도 천안시',
  title: '천안시 주차장 조례',
  serialNo: '2178131',
  promulgationNo: '2977',
  effectiveFrom: '2026-10-12',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2178131',
  article: '제11조제1항, 별표 2',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    MONASTERY_CONDITION,
    {
      uses: ['운수시설', '장례시설'],
      note: "조례 별표에 이 용도가 적혀 있지 않습니다. 별표가 옛 용도분류를 쓰고 있을 수 있으므로 '그 밖의 건축물' 기준이 맞는지 확인해야 합니다.",
    },
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('70'),
      facilityText: '1. 위락시설',
      criteriaText: '- 시설면적 70㎡당 1대(시설면적/70㎡)',
    },
    {
      key: '제2호',
      uses: [
        '문화 및 집회시설',
        '종교시설',
        '의료시설',
        '운동시설',
        '업무시설',
        '판매시설',
        '방송통신시설 방송국',
      ],
      excludedUses: [...SEATED, '정신병원', '요양병원', '격리병원', '오피스텔'],
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다), 종교시설, 판매 및 영업시설, 의료시설(정신병원․요양병원 및 격리 병원을 제외한다), 운동시설(골프장․골프연습장 및 옥외 수영장을 제외한다), 업무시설(오피스텔을 제외한다), 공공용시설 중 방송국',
      criteriaText: '- 시설면적 100㎡당 1대(시설면적/100㎡)',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: ALL_PUBLIC_NEIGHBORHOOD,
      formula: perSqm('135'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법시행령」 별표 1 제3호바목 및 사목을 제외한다) 제2종 근린생활시설, 숙박시설',
      criteriaText: '- 시설면적 135㎡당 1대 (시설면적/135㎡)',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다중주택', '다가구주택'],
      formula: detachedHouse('50', '135', '90'),
      facilityText: '4. 단독주택(다중주택, 다가구주택을 제외한다)',
      criteriaText:
        '- 시설면적 50㎡초과 135㎡이하의 경우에는 1대\n- 시설면적 135㎡초과의 경우에는 1대에\n135㎡ 초과 하는 90㎡당 1대를 더한 대수\n[1+{(시설면적-135㎡)/90㎡}]',
    },
    {
      key: '제5호',
      uses: ['오피스텔', '공동주택', '다중주택', '다가구주택'],
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 공동주택(기숙사, 「주택법」에 의한 원룸형 주택, 기숙사형 주택은 제외한다), 다중주택, 다가구주택, 업무시설 중 오피스텔',
      criteriaText:
        '- 해당 주택의 전용면적의 합계를 기준으로 하여 다음 표에서 정하는 면적당 대수의 비율로 산정한 주차대수(소숫점이하의 끝수는 이를 한 대로 본다)이상의 주차장을 설치하되, 세대당 주차대수가 1대 이상이 되도록 해야 한다. 이 경우 다중주택, 다가구주택 및 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따른다.',
    },
    {
      key: '제6호',
      uses: ['도시형생활주택'],
      formula: BY_HOUSEHOLDS,
      facilityText: '6. 「주택법 시행령」제10조제1항제1호에 따른 원룸형 주택',
      criteriaText:
        '「주택건설기준 등에 관한규정」제27조제1항제1호에 따라 산정된 주차대수',
    },
    {
      key: '제7호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '7. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '- 골프장 1홀 당 10대(홀의 수×10)\n- 골프연습장 0.7타석 당 1대(타석의 수÷0.7)\n- 옥외수영장 정원 10명 당 1대(정원/10명)\n- 관람장 정원 70인 당 1대(정원/70명)',
    },
    {
      key: '제8호',
      uses: ['창고시설', '공장'],
      formula: perSqm('300'),
      facilityText: '8. 창고시설, 공장',
      criteriaText: '- 시설면적 300㎡당 1대(시설면적/ 300㎡)',
    },
    {
      key: '제9호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '9. 기타 건축물',
      criteriaText: '- 시설면적 200㎡ 당 1대(시설면적/200㎡)',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소․양수장․정수장․대피소․공중화장실, 그 밖의 이와 유사한 시설\n나. 종교시설 중 수도원․수녀원․제실 및 사당\n다. 동물 및 식물관련시설(도축장 및 도계장을 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없는 한 「건축법 시행령」 별표1의 규정에 의한 시설물에 의하되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축 또는 설치하려는 경우에는 부설주차장을 설치하지 아니할 수 있다.',
    ),
  ],
})
