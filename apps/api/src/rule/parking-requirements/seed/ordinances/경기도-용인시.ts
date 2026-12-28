import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  INDUSTRIAL,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  PUBLIC_NEIGHBORHOOD,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 용인시 주차장 설치 및 관리 조례 제23조제1항, 별표 7. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 용인시',
  title: '용인시 주차장 설치 및 관리 조례',
  serialNo: '2171615',
  promulgationNo: '2790',
  effectiveFrom: '2026-09-29',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2171615',
  article: '제23조제1항, 별표 7',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['생활숙박시설'],
      note: '면적 기준과 호실당 대수 가운데 많은 쪽을 적용합니다. 호실 수를 확인해야 합니다.',
    },
    {
      uses: ['공장'],
      fromSqm: '100000',
      exceptUses: ['지식산업센터'],
      note: '첨단업종 공장은 시설면적 가운데 10만㎡를 넘는 면적에 800㎡당 1대를 적용합니다(별표 7 제7호 단서).',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('67'),
      facilityText: '1. 위락시설',
      criteriaText: '○ 시설면적 67㎡당 1대(시설면적/67㎡)',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원은 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례시설',
      criteriaText: '○ 시설면적 100㎡당 1대(시설면적/100㎡)',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: [...PUBLIC_NEIGHBORHOOD, '생활숙박시설'],
      formula: perSqm('132'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '○ 시설면적 132㎡당 1대(시설면적/132㎡)\n○ 숙박시설 중 생활숙박시설은 시설면적 100㎡당 1대 또는 호실 당 0.7대로 하되, 이 중 주차대수가 많은 것을 적용한다.',
    },
    {
      key: '제3호-2',
      uses: ['생활숙박시설'],
      formula: perSqm('100'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '○ 시설면적 132㎡당 1대(시설면적/132㎡)\n○ 숙박시설 중 생활숙박시설은 시설면적 100㎡당 1대 또는 호실 당 0.7대로 하되, 이 중 주차대수가 많은 것을 적용한다.',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택을 제외한다)',
      criteriaText:
        '○ 시설면적 50㎡초과 150㎡이하: 1대\n○ 시설면적 150㎡ 초과: 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수\n〔1+❴(시설면적-150㎡)/100㎡❵〕',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택ㆍ공동주택(기숙사를 제외한다)ㆍ업무시설 중 오피스텔',
      criteriaText:
        '○ 「주택건설기준 등에 관한 규정」제27조제1항에 따라 산정된 주차대수로 하되, 세대당 주차대수가 1대 이상이 되도록 한다. 이 경우 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따른다.\n○ 「주택건설기준 등에 관한 규정」제27조제1항제2호에 따른 도시형 생활주택(아파트형주택, 주택으로 쓰는 층수가 4개층 이하인 단지형 연립주택 및 단지형 다세대 주택)은 세대당 주차대수가 1대(세대당 전용면적이 30㎡ 이상 60㎡ 이하인 경우 0.7대, 세대당 전용면적이 30㎡ 미만인 경우 0.6대) 이상이 되도록 한다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장은 1홀당 15대(홀의 수×15)\n○ 골프연습장은 1타석당 1대(타석의 수×1)\n○ 옥외수영장은 정원 8명당 1대(정원/8명)\n○ 관람장은 정원 50명당 1대(정원/50명)',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '7. 수련시설, 공장(지식산업센터는 제외한다), 발전시설',
      criteriaText:
        '○ 시설면적 350㎡당 1대(시설면적/350㎡) 단, 공장 중 첨단업종 공장은 시설면적 중 10만㎡를 초과하는 면적은 800㎡ 당 1대로 한다.',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '8. 창고시설',
      criteriaText: '○ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '9. 학생용 기숙사',
      criteriaText: '○ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제10호',
      uses: ['데이터센터'],
      formula: perSqm('400'),
      facilityText: '10. 방송통신시설 중 데이터센터',
      criteriaText: '○ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제11호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '11. 그 밖의 건축물',
      criteriaText: '○ 시설면적 200㎡당 1대(시설면적/200㎡)',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소ㆍ양수장ㆍ정수장ㆍ대피소ㆍ공중화장실, 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원ㆍ수녀원ㆍ제실(祭室) 및 사당\n다. 동물 및 식물 관련 시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없는 한 「건축법 시행령」 별표 1에 따른 시설물에 의하되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축 또는 설치하려는 경우에는 부설주차장을 설치하지 아니할 수 있다.',
    ),
  ],
})
