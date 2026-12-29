import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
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

/** 여주시 주차장 조례 제13조제1항, 별표 9. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 여주시',
  title: '여주시 주차장 조례',
  serialNo: '2199731',
  promulgationNo: '1554',
  effectiveFrom: '2026-12-21',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2199731',
  article: '제13조제1항, 별표 9',
  managementZones: ['계획관리지역'],
  reviewConditions: [MONASTERY_CONDITION],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('70'),
      facilityText: '1. 위락시설',
      criteriaText: '시설면적 70㎡당 1대',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원은 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '시설면적 100㎡당 1대',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: [...PUBLIC_NEIGHBORHOOD, '생활숙박시설'],
      formula: perSqm('134'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다.)은 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '시설면적 134㎡당 1대. 단, 숙박시설 중 생활숙박시설은 호실당 1대',
    },
    {
      key: '제3호-2',
      uses: ['생활숙박시설'],
      formula: BY_ROOMS,
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다.)은 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '시설면적 134㎡당 1대. 단, 숙박시설 중 생활숙박시설은 호실당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '67'),
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '○시설면적 50㎡ 초과 150㎡ 이하 : 1대\n○시설면적 150㎡ 초과 : 1대에 150㎡를 초과하는 67㎡당 1대를 더한 대수',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사는 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '1. 「주택건설기준 등에 관한 규정」제27조제1항에 따라 산정된 주차대수의 1.3배 이상으로 하며 세대당 1대 미만인 경우에는 세대당 1대 이상으로 한다. 이 경우 다가구주택 및 오피스텔의 전용면적은 공동주택의 전용면적 산정 방법을 따른다. (소수점 이하의 끝수는 이를 한 대로 본다.)\n2. 「주택법 시행령」제10조제1항제1호에 따른 원룸형 주택은 제1호에도 불구하고 세대당 주차대수가 0.8대(세대당 전용면적이 30제곱미터 미만인 경우에는 0.7대)이상이 되도록 주차장을 설치한다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○골프장 : 1홀당 15대\n○골프연습장 : 1타석 당 1.5대\n○옥외수영장 : 정원 15명당 1대\n○관람장 : 정원 67명당 1대',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '시설면적 350㎡당 1대',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('400'),
      facilityText: '8. 창고시설',
      criteriaText: '시설면적 400㎡당 1대',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '9. 학생용 기숙사',
      criteriaText: '시설면적 400㎡당 1대',
    },
    {
      key: '제10호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '10. 그 밖의 건축물',
      criteriaText: '시설면적 200㎡당 1대',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소·양수장·정수장·대피소·공중화장실, 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원·수녀원·제실(祭室) 및 사당\n다. 동물 및 식물 관련 시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없으면 「건축법 시행령」 별표 1에 따르되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축하거나 설치하려는 경우에는 부설주차장을 설치하지 않을 수 있다.',
    ),
  ],
})
