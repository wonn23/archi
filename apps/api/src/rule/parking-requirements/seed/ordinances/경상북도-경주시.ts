import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  PUBLIC_NEIGHBORHOOD,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 경주시 주차장 조례 제13조, 별표 8. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경상북도 경주시',
  title: '경주시 주차장 조례',
  serialNo: '2112099',
  promulgationNo: '1954',
  effectiveFrom: '2026-02-25',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2112099',
  article: '제13조, 별표 8',
  managementZones: [],
  reviewConditions: [
    MONASTERY_CONDITION,
    {
      uses: ['종교시설', '운수시설'],
      note: "조례 별표에 이 용도가 적혀 있지 않습니다. 별표가 옛 용도분류를 쓰고 있을 수 있으므로 '그 밖의 건축물' 기준이 맞는지 확인해야 합니다.",
    },
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('80'),
      facilityText: '1. 위락시설',
      criteriaText: '○ 시설면적 80㎡당 1대',
    },
    {
      key: '제2호',
      uses: [
        '문화 및 집회시설',
        '의료시설',
        '운동시설',
        '업무시설',
        '방송통신시설 방송국',
        '장례시설',
        '판매시설',
      ],
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 판매 및 영업시설, 의료시설(정신병원ㆍ요양병원 및 격리병원은 제외한다), 운동시설(골프장·골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '○ 시설면적 100㎡당 1대',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: PUBLIC_NEIGHBORHOOD,
      formula: perSqm('200'),
      facilityText:
        '3. 제1종 근린생활시설〔「건축법 시행령」별표 1 제3호 바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)은 제외한다〕, 제2종 근린생활시설, 숙박시설',
      criteriaText: '○ 시설면적 200㎡당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '○ 시설면적 50㎡초과 150㎡이하 1대\n○ 시설면적 150㎡초과 : 1대에 150㎡를\n초과하는 100㎡당 1대를 더한 대수\n[1+((시설면적-150㎡)/100㎡]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사는 제외한다.) 업무시설중 오피스텔',
      criteriaText:
        '○ 전용면적(오피스텔의 전용면적은 공동주택의 전용면적 산정방법에 따른다)의 합계를 기준으로 하여 다음 각호의 1에서 정하는 면적당 대수의 비율로 산정한 주차대수 (소수점 이하의 끝수는 이를 1대로 본다) 이상의 주차장을 설치하되 세대당, 호실당 주차 대수가 1대 (세대당, 호실당 전용면적이 60㎡이하인 경우에는 0.7대)이상이 되도록 하여야 한다.\n1. 전용면적이 85㎡이하인 경우 95㎡당 1대\n2. 전용면적이 85㎡를 초과하는 경우75㎡당 1대',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장 : 1홀당 10대(홀의수×10)\n○ 골프연습장 : 1타석당 1대(타석의 수×1)\n○ 옥외수영장 : 정원 15인당 1대(정원/15인)\n○ 관람장 : 정원 100인당 1대(정원/100인)',
    },
    {
      key: '제7호',
      uses: ['수련시설', '발전시설'],
      formula: perSqm('350'),
      facilityText: '7. 수련시설, 발전시설',
      criteriaText: '○ 시설면적 350㎡당 1대(시설면적/350㎡)',
    },
    {
      key: '제8호',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('450'),
      facilityText: '8. 공장(아파트형은 제외한다)',
      criteriaText: '○ 시설면적 450㎡당 1대(시설면적/450㎡)',
    },
    {
      key: '제9호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '9. 창고시설',
      criteriaText: '○ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제10호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '10. 학생용 기숙사',
      criteriaText: '○ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제11호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('300'),
      facilityText: '11. 그 밖의 건축물',
      criteriaText: '○ 시설면적 300㎡당 1대(시설면적/300㎡)',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소ㆍ양수장ㆍ정수장ㆍ대피소ㆍ공중화장실, 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원ㆍ수녀원ㆍ제실(祭室) 및 사당\n다. 동물 및 식물 관련 시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없으면 「건축법 시행령」 별표 1에 따르되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축하거나 설치하려는 경우에는 부설주차장을 설치하지 않을 수 있다.',
    ),
  ],
})
