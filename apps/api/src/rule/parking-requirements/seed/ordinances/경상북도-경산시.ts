import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  BY_HOUSEHOLDS,
  BY_ROOMS,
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

/** 경산시 주차장 조례 제13조, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경상북도 경산시',
  title: '경산시 주차장 조례',
  serialNo: '2072899',
  promulgationNo: '1596',
  effectiveFrom: '2025-09-29',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2072899',
  article: '제13조, 별표 2',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [MONASTERY_CONDITION],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('70'),
      facilityText: '1. 위락시설',
      criteriaText: '○ 시설면적 70㎡당 1대(시설면적/70㎡)',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설 (정신병원ㆍ요양병원 및 격리병원은 제외 한다), 운동시설 (골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(외국 공관 및 오피스텔은 제외한다), 방송통신 시설 중 방송국, 장례식장',
      criteriaText: '○ 시설면적 100㎡당 1대(시설면적/100㎡)',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: [...PUBLIC_NEIGHBORHOOD, '생활숙박시설'],
      formula: perSqm('150'),
      facilityText:
        '3. 제1종 근린생활시설[「건축법 시행령」 별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)은 제외한다], 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '○ 시설면적 150㎡당 1대(시설면적/150㎡)\n다만, 생활숙박시설은 호실당 1대로 한다.',
    },
    {
      key: '제3호-2',
      uses: ['생활숙박시설'],
      formula: BY_ROOMS,
      facilityText:
        '3. 제1종 근린생활시설[「건축법 시행령」 별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)은 제외한다], 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '○ 시설면적 150㎡당 1대(시설면적/150㎡)\n다만, 생활숙박시설은 호실당 1대로 한다.',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '100', '100'),
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '○ 시설면적 50㎡ 초과 100㎡ 이하 : 1대\n○ 시설면적 100㎡ 초과 : 1대에 100㎡를 초과하는 100㎡당 1대를 더한 대수\n[1+{(시설면적-100㎡)/100㎡}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사는 제외 한다), 업무시설 중 오피스텔',
      criteriaText:
        '○ 다가구주택은 가구당 주차대수 1대(가구당 전용면적이 30㎡ 이하인 경우 0.75대) 이상이 되도록 하여야 한다.\n○ 공동주택 및 업무시설 중 오피스텔은 세대 (호실)당 주차대수 1.5대[세대(호실)당 전용면적 30㎡ 이하인 경우 0.7대, 60㎡ 이하인 경우 1.05대, 85㎡ 이하인 경우 1.4대] 이상이 되도록 하여야 한다.\n○ 원룸형주택은 세대당 주차대수 0.9대(세대당 전용면적이 30㎡ 이하인 경우 0.7대) 이상이 되도록 하여야 한다.\n○ ⌜주택법⌟에 따른 사업계획 승인 대상은\n⌜주택건설기준 등에 관한 규정⌟에 따른다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장 : 1홀당 15대(홀의 수×15)\n○ 골프연습장 : 1타석당 1.5대(타석의 수×1.5)\n○ 옥외수영장 : 정원 10명당 1대(정원/10명)\n○ 관람장 : 정원 67명당 1대(정원/67명)',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('250'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '○ 시설면적 250㎡당 1대(시설면적/250㎡)',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('350'),
      facilityText: '8. 창고시설',
      criteriaText: '○ 시설면적 350㎡당 1대(시설면적/350㎡)',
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
      uses: ['그 밖의 건축물'],
      excludedUses: ['기숙사'],
      formula: perSqm('250'),
      facilityText: '10. 그 밖의 건축물',
      criteriaText:
        '○ 시설면적 250㎡당 1대(시설면적/250㎡)\n다만, 기숙사는 200㎡당 1대로 한다.',
    },
    {
      key: '제10호-2',
      uses: ['기숙사'],
      formula: perSqm('200'),
      facilityText: '10. 그 밖의 건축물',
      criteriaText:
        '○ 시설면적 250㎡당 1대(시설면적/250㎡)\n다만, 기숙사는 200㎡당 1대로 한다.',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소·양수장·정수장·대피소·공중화장실, 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원·수녀원·제실(祭室) 및 사당\n다. 동물 및 식물 관련 시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없으면 「건축법 시행령」 별표 1에 따르되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축하거나 설치하려는 경우에는 부설주차장을 설치하지 않을 수 있다.',
    ),
  ],
})
