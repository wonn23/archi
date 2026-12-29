import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  MONASTERY_CONDITION,
  SEATED,
  byBands,
  detachedHouse,
  exemption,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 청주시 주차장 조례 제15조제1항, 별표 7. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '충청북도 청주시',
  title: '청주시 주차장 조례',
  serialNo: '2170297',
  promulgationNo: '1823',
  effectiveFrom: '2026-09-23',
  effectiveTo: '2026-12-31',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2170297',
  article: '제15조제1항, 별표 7',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    MONASTERY_CONDITION,
    {
      uses: ['운수시설'],
      note: "조례 별표에 이 용도가 적혀 있지 않습니다. 별표가 옛 용도분류를 쓰고 있을 수 있으므로 '그 밖의 건축물' 기준이 맞는지 확인해야 합니다.",
    },
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('67'),
      facilityText: '1. 위락시설',
      criteriaText: 'ㆍ시설면적 67㎡당 1대',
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
      ],
      excludedUses: [
        ...SEATED,
        '정신병원',
        '요양병원',
        '격리병원',
        '오피스텔',
        '예식장',
        '집회장',
      ],
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 영업시설, 의료시설(정신병원ㆍ요양병원 및 격리병원을 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장을 제외한다), 업무시설(오피스텔은 제외한다), 방송통신시설 중 방송국, 숙박시설(생활숙박시설은 제외한다)',
      criteriaText:
        'ㆍ시설면적 100㎡당 1대(단, 예식장, 장례식장, 집회장의 경우는 80㎡당 1대로 한다.)',
    },
    {
      key: '제2호-2',
      uses: ['예식장', '집회장', '장례시설'],
      formula: perSqm('80'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 영업시설, 의료시설(정신병원ㆍ요양병원 및 격리병원을 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장을 제외한다), 업무시설(오피스텔은 제외한다), 방송통신시설 중 방송국, 숙박시설(생활숙박시설은 제외한다)',
      criteriaText:
        'ㆍ시설면적 100㎡당 1대(단, 예식장, 장례식장, 집회장의 경우는 80㎡당 1대로 한다.)',
    },
    {
      key: '제3호',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
      excludedUses: [...ALL_PUBLIC_NEIGHBORHOOD, '다중생활시설'],
      formula: perSqm('150'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목은 제외), 제2종 근린생활 시설',
      criteriaText:
        'ㆍ시설면적 150㎡당 1대\nㆍ제2종근린생활시설 중 다중생활시설의 경우 시설면적 100㎡당 1대',
    },
    {
      key: '제3호-2',
      uses: ['다중생활시설'],
      formula: perSqm('100'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목은 제외), 제2종 근린생활 시설',
      criteriaText:
        'ㆍ시설면적 150㎡당 1대\nㆍ제2종근린생활시설 중 다중생활시설의 경우 시설면적 100㎡당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택', '다중주택'],
      formula: detachedHouse('50', '150', '87'),
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        'ㆍ시설면적 50㎡ 초과 150㎡ 이하인 경우에는 1대, 시설면적 150㎡ 초과의 경우에는 1대에 150㎡를 초과하는 87㎡당 1대를 더한 대수\nㆍ다중주택의 경우 시설면적 50㎡ 초과 150㎡ 이하인 경우에는 1대, 시설면적 150㎡ 초과의 경우에는 1대에 150㎡를 초과하는 50㎡당 1대를 더한 대수',
    },
    {
      key: '제4호-2',
      uses: ['다중주택'],
      formula: detachedHouse('50', '150', '50'),
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        'ㆍ시설면적 50㎡ 초과 150㎡ 이하인 경우에는 1대, 시설면적 150㎡ 초과의 경우에는 1대에 150㎡를 초과하는 87㎡당 1대를 더한 대수\nㆍ다중주택의 경우 시설면적 50㎡ 초과 150㎡ 이하인 경우에는 1대, 시설면적 150㎡ 초과의 경우에는 1대에 150㎡를 초과하는 50㎡당 1대를 더한 대수',
    },
    {
      key: '제5호',
      uses: ['오피스텔', '공동주택', '생활숙박시설', '다가구주택'],
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 공동주택(기숙사를 제외한다), 업무시설 중 오피스텔, 생활숙박시설,다가구주택, 도시형 생활주택',
      criteriaText:
        'ㆍ(전용면적 60㎡ 이하)\n세대(호실) 당 1.05대 이상\nㆍ(전용면적 60㎡ 초과 ~ 85㎡ 이하)\n세대(호실) 당 1.5대 이상\nㆍ(전용면적 85㎡초과 )\n전용면적 60㎡ 당 1대 (다만, 세대(호실)당 1.7대 이상)\nㆍ다가구주택의 경우 「주택건설기준 등에 관한 규정」 제27조제1항에 따라 산정된 주차면수\nㆍ「주택법 시행령」 제10조제1항에 따른 도시형 생활주택(단지형 연립주택 또는 단지형 다세대주택 중 주택으로 쓰는 층수를 5개층까지 건축하는 경우 제외)의 전용면적이 30㎡ 이상 60㎡ 이하인 경우 세대(호실)당 주차대수 0.9대(전용면적이 30㎡ 미만인 경우 0.7대)이상',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        'ㆍ골프장의 경우에는 1홀당 10대\nㆍ골프연습장의 경우에는 1타석당 1대\nㆍ옥외수영장의 경우에는 정원 15명당 1대\nㆍ관람장의 경우에는 정원 70명당 1대',
    },
    {
      key: '제7호',
      uses: ['수련시설', '발전시설'],
      formula: perSqm('350'),
      facilityText: '7. 수련시설, 공장(지식산업센터는 제외한다), 발전시설',
      criteriaText:
        'ㆍ시설면적 350㎡당 1대(시설면적/350㎡)\n(단, 공장의 시설면적이 1만㎡ 이상인 경우 1만㎡까지 350㎡당 1대에 1만㎡초과하는 450㎡당 1대를 더한 대수)',
    },
    {
      key: '제7호-2',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: byBands(
        {overSqm: '0', baseSpaces: '0', sqmPerSpace: '350'},
        {overSqm: '10000', baseSpaces: '10000/350', sqmPerSpace: '450'},
      ),
      facilityText: '7. 수련시설, 공장(지식산업센터는 제외한다), 발전시설',
      criteriaText:
        'ㆍ시설면적 350㎡당 1대(시설면적/350㎡)\n(단, 공장의 시설면적이 1만㎡ 이상인 경우 1만㎡까지 350㎡당 1대에 1만㎡초과하는 450㎡당 1대를 더한 대수)',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '8. 창고시설',
      criteriaText: 'ㆍ시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제9호',
      uses: ['지식산업센터'],
      formula: perSqm('200'),
      facilityText: '9. 그 밖의 건축물',
      criteriaText:
        'ㆍ시설면적 300㎡당 1대(시설면적/300㎡)\n(단, 「산업집적 활성화 및 공장 설립에 관한 법률」에 따른 지식산업센터에 해당되는 건축물은 시설면적 200㎡당 1대)',
    },
    {
      key: '제9호-2',
      uses: ['그 밖의 건축물'],
      formula: perSqm('300'),
      facilityText: '9. 그 밖의 건축물',
      criteriaText:
        'ㆍ시설면적 300㎡당 1대(시설면적/300㎡)\n(단, 「산업집적 활성화 및 공장 설립에 관한 법률」에 따른 지식산업센터에 해당되는 건축물은 시설면적 200㎡당 1대)',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소ㆍ양수장ㆍ정수장ㆍ대피소ㆍ공중화장실, 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원ㆍ수녀원ㆍ제실(祭室) 및 사당\n다. 동물 및 식물 관련 시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없으면 「건축법 시행령」 별표 1에 따르며, 다음 각 목의 어느 하나에 해당하는 시설물을 건축하거나 설치하려는 경우에는 부설주차장을 설치하지 않을 수 있다.',
    ),
  ],
})
