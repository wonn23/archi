import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  BY_HOUSEHOLDS,
  BY_ROOMS,
  BY_SEATS,
  MONASTERY_CONDITION,
  PUBLIC_NEIGHBORHOOD,
  SEATED,
  byBands,
  detachedHouse,
  exemption,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 거제시 주차장 조례 제15조제2항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경상남도 거제시',
  title: '거제시 주차장 조례',
  serialNo: '2184983',
  promulgationNo: '2434',
  effectiveFrom: '2026-11-12',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2184983',
  article: '제15조제2항, 별표 2',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['관광숙박시설', '숙박시설'],
      zones: ALL_MANAGEMENT_ZONES,
      note: '도시지역 밖에 건축하는 관광숙박시설은 150㎡당 1대입니다(별표 2 제4호의2 단서).',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('100'),
      facilityText: '1. 위락시설',
      criteriaText: '○ 시설면적 100㎡당 1대(시설면적/100㎡)',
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
        '방송통신시설 방송국',
      ],
      excludedUses: [...SEATED, '정신병원', '요양병원', '격리병원'],
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설(종교집회장 중 기도원ㆍ수도원ㆍ수녀원ㆍ제실(祭室) 및 사당 등은 제외한다), 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원은 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 방송통신시설 중 방송국',
      criteriaText: '○ 시설면적 100㎡당 1대(시설면적/100㎡)',
    },
    {
      key: '제2호의2',
      uses: ['장례시설'],
      formula: perSqm('75'),
      facilityText: '2의2. 장례식장',
      criteriaText: '○ 시설면적 75㎡당 1대(시설면적/75㎡)',
    },
    {
      key: '제3호',
      uses: ['업무시설'],
      excludedUses: ['외국공관', '오피스텔'],
      formula: perSqm('100'),
      facilityText: '3. 업무시설(외국공관은 제외한다)',
      criteriaText:
        '○ 시설면적 100㎡당 1대(시설면적/100\n㎡). 다만, 오피스텔은 1호실당 전용면적이 40㎡ 이하인 경우에는 1호실당 1대로 하고, 1호실당 전용면적이 40㎡ 초과하는 40㎡당 1대를 더한 대수〔1＋{1호실당 전용면적-40㎡)/40㎡}〕이 경우 전용면적은 공동주택의 전용면적 산정방법을 따른다.',
    },
    {
      key: '제3호-2',
      uses: ['오피스텔'],
      formula: BY_ROOMS,
      facilityText: '3. 업무시설(외국공관은 제외한다)',
      criteriaText:
        '○ 시설면적 100㎡당 1대(시설면적/100\n㎡). 다만, 오피스텔은 1호실당 전용면적이 40㎡ 이하인 경우에는 1호실당 1대로 하고, 1호실당 전용면적이 40㎡ 초과하는 40㎡당 1대를 더한 대수〔1＋{1호실당 전용면적-40㎡)/40㎡}〕이 경우 전용면적은 공동주택의 전용면적 산정방법을 따른다.',
    },
    {
      key: '제4호',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
      excludedUses: [...PUBLIC_NEIGHBORHOOD, '골프연습장', '다중생활시설'],
      formula: perSqm('120'),
      facilityText:
        '4. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)은 제외한다), 제2종 근린생활시설(골프연습장 및 종교집회장 중 기도원ㆍ수도원ㆍ수녀원ㆍ제실(祭室) 및 사당 등은 제외한다)',
      criteriaText:
        '○ 시설면적 120㎡당 1대(시설면적/120㎡), 다만, 「건축법 시행령」별표 1 제4호거목의 다중생활시설은 100㎡당 1대(시설면적/100㎡)',
    },
    {
      key: '제4호-2',
      uses: ['다중생활시설'],
      formula: perSqm('100'),
      facilityText:
        '4. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)은 제외한다), 제2종 근린생활시설(골프연습장 및 종교집회장 중 기도원ㆍ수도원ㆍ수녀원ㆍ제실(祭室) 및 사당 등은 제외한다)',
      criteriaText:
        '○ 시설면적 120㎡당 1대(시설면적/120㎡), 다만, 「건축법 시행령」별표 1 제4호거목의 다중생활시설은 100㎡당 1대(시설면적/100㎡)',
    },
    {
      key: '제4호의2',
      uses: ['숙박시설'],
      formula: perSqm('100'),
      facilityText: '4의2. 숙박시설',
      criteriaText:
        '○ 시설면적 100㎡당 1대(시설면적/100㎡),다만, 도시지역 이외의 지역에 건축하는 관광숙박시설은 150㎡당 1대(시설면적/150㎡)',
    },
    {
      key: '제5호',
      region: '도시지역',
      uses: ['단독주택'],
      excludedUses: ['다가구주택', '다중주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText:
        '5. 단독주택(다중주택과 다가구주택은 제외하며, 도시지역, 계획관리지역 및 지구단위계획구역에 건축하는 것에 한한다)',
      criteriaText:
        '○ 시설면적 50㎡(지구단위계획구역을 제외한 계획관리지역은 100㎡) 초과 150㎡ 이하 : 1대\n○ 시설면적 150㎡ 초과 : 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수 [1+{(시설면적-150㎡)/100㎡}]',
    },
    {
      key: '제5호-2',
      region: '계획관리지역',
      uses: ['단독주택'],
      excludedUses: ['다가구주택', '다중주택'],
      formula: detachedHouse('100', '150', '100'),
      facilityText:
        '5. 단독주택(다중주택과 다가구주택은 제외하며, 도시지역, 계획관리지역 및 지구단위계획구역에 건축하는 것에 한한다)',
      criteriaText:
        '○ 시설면적 50㎡(지구단위계획구역을 제외한 계획관리지역은 100㎡) 초과 150㎡ 이하 : 1대\n○ 시설면적 150㎡ 초과 : 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수 [1+{(시설면적-150㎡)/100㎡}]',
    },
    {
      key: '제6호',
      region: '보전관리지역',
      uses: ['단독주택'],
      excludedUses: ['다가구주택', '다중주택'],
      formula: byBands({overSqm: '150', baseSpaces: '0', sqmPerSpace: '100'}),
      facilityText:
        '6. 단독주택(다중주택과 다가구주택은 제외하며, 계획관리지역 및 지구단위계획구역을 제외한 관리지역에 건축하는 것에 한한다)',
      criteriaText:
        '○ 시설면적 150㎡ 초과하는 100㎡당 1대 [(시설면적-150㎡)/100㎡]',
    },
    {
      key: '제6호-2',
      region: '생산관리지역',
      uses: ['단독주택'],
      excludedUses: ['다가구주택', '다중주택'],
      formula: byBands({overSqm: '150', baseSpaces: '0', sqmPerSpace: '100'}),
      facilityText:
        '6. 단독주택(다중주택과 다가구주택은 제외하며, 계획관리지역 및 지구단위계획구역을 제외한 관리지역에 건축하는 것에 한한다)',
      criteriaText:
        '○ 시설면적 150㎡ 초과하는 100㎡당 1대 [(시설면적-150㎡)/100㎡]',
    },
    {
      key: '제6호의2',
      uses: ['다중주택'],
      formula: detachedHouse('50', '100', '50'),
      facilityText: '6의2. 단독주택(다중주택에 한한다)',
      criteriaText:
        '○ 시설면적 50㎡ 초과 100㎡ 이하 : 1대\n○ 시설면적 100㎡ 초과 : 1대에 100㎡를 초과하는 50㎡당 1대를 더한 대수 [1+{(시설면적-100㎡)/50㎡}]',
    },
    {
      key: '제7호',
      uses: ['다가구주택', '공동주택'],
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '7. 다가구주택, 공동주택(도시형 생활주택은 포함하며, 기숙사는 제외한다)',
      criteriaText:
        '○ 세대당 전용면적이 85㎡를 초과하는 경우 그 초과하는 세대의 전용면적의 합계를 기준으로 하여 75㎡당 1대 이상의 주차대수로 하고, 세대당 전용면적이 60㎡를 초과하고 85㎡ 이하인 경우 그 세대당 1.1대 이상의 주차대수로 하며, 세대당 전용면적이 60㎡ 이하인 경우 그 세대당 1대 이상의 주차대수로 한다. 다만, 「주택법 시행령」 제10조제1항제1호에 따른 원룸형 주택은 세대당 0.9대(세대당 전용면적이 30제곱미터 미만인 경우에는 0.75대) 이상의 주차대수로 한다. 이 경우 소수점 이하의 끝수는 이를 1대로 하고, 전용면적은 공동주택의 전용면적 산정방법을 따른다.',
    },
    {
      key: '제8호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '8. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장 : 1홀당 10대(홀의 수× 10)\n○ 골프연습장 : 1타석당 1대(타석의 수× 1)\n○ 옥외수영장 : 정원 15인당 1대(정원/15인)\n○ 관람장 : 정원 50인당 1대(정원/50인)',
    },
    {
      key: '제9호',
      uses: ['수련시설', '발전시설'],
      formula: perSqm('300'),
      facilityText: '9. 수련시설, 발전시설',
      criteriaText: '○ 시설면적 300㎡당 1대(시설면적/300㎡)',
    },
    {
      key: '제10호',
      uses: ['기숙사'],
      excludedUses: ['학생용 기숙사'],
      formula: perSqm('150'),
      facilityText: '10. 기숙사',
      criteriaText:
        '○ 시설면적 150㎡당 1대(시설면적/150㎡), 다만, 학생용 기숙사는 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제10호-2',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '10. 기숙사',
      criteriaText:
        '○ 시설면적 150㎡당 1대(시설면적/150㎡), 다만, 학생용 기숙사는 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제11호',
      uses: ['공장'],
      formula: perSqm('350'),
      facilityText: '11. 공장',
      criteriaText: '○ 시설면적 350㎡당 1대(시설면적/350㎡)',
    },
    {
      key: '제12호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '12. 창고시설',
      criteriaText: '○ 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제13호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('300'),
      facilityText: '13. 그 밖의 건축물',
      criteriaText: '○ 시설면적 300㎡당 1대(시설면적/300㎡)',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소·양수장·정수장·대피소·공중화장실, 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원·수녀원·제실(祭室) 및 사당\n다. 동물 및 식물 관련 시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없으면 「건축법 시행령」 별표 1에 따르되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축하거나 설치하려는 경우에는 부설주차장을 설치하지 않을 수 있다.',
    ),
  ],
})
