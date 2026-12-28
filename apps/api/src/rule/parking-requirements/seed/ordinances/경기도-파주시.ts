import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_ROOMS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  INDUSTRIAL,
  MONASTERY_CONDITION,
  NEIGHBORHOOD_AND_LODGING,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 파주시 주차장 설치 및 관리 조례 제19조제1항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 파주시',
  title: '파주시 주차장 설치 및 관리 조례',
  serialNo: '2084279',
  promulgationNo: '2331',
  effectiveFrom: '2025-11-11',
  effectiveTo: '2026-12-31',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2084279',
  article: '제19조제1항, 별표 2',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['다가구주택'],
      note: '일반산업단지 안의 다가구주택은 세대(가구)마다 0.5대 이상입니다(별표 2 제9호).',
    },
    {
      uses: ['공장'],
      fromSqm: '100000',
      exceptUses: ['지식산업센터'],
      note: '10만㎡ 이상인 첨단산업 공장은 525㎡마다 1대입니다(별표 2 제7호 단서).',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('50'),
      facilityText: '1. 위락시설',
      criteriaText: '○시설면적 50㎡마다 1대',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('75'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다), 종교 시설, 판매시설, 운수시설, 의료시설(정신병원․요양병원 및 격리병원은 제외한다), 운동 시설(골프장․골프연습장 및 옥외수영장을 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '○시설면적 75㎡마다 1대',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: [...ALL_PUBLIC_NEIGHBORHOOD, '생활숙박시설'],
      formula: perSqm('100'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」별표 1 제3호바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설(생활숙박시설은 제외한다)',
      criteriaText: '○시설면적 100㎡마다 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택', '다중주택'],
      formula: detachedHouse('50', '100', '100'),
      facilityText: '4. 단독주택(다가구주택을 제외한다)',
      criteriaText:
        '○시설면적 50㎡ 초과 100㎡ 이하: 1대\n○시설면적 100㎡ 초과: 1대에 100㎡를 초과하는 100㎡마다 1대를 더한 대수\n○다중주택: 세대(가구, 호 또는 실을 말한다)마다 0.7대 이상',
    },
    {
      key: '제4호-2',
      uses: ['다중주택'],
      formula: BY_ROOMS,
      facilityText: '4. 단독주택(다가구주택을 제외한다)',
      criteriaText:
        '○시설면적 50㎡ 초과 100㎡ 이하: 1대\n○시설면적 100㎡ 초과: 1대에 100㎡를 초과하는 100㎡마다 1대를 더한 대수\n○다중주택: 세대(가구, 호 또는 실을 말한다)마다 0.7대 이상',
    },
    {
      key: '제5호',
      uses: ['오피스텔', '다가구주택', '공동주택', '생활숙박시설'],
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사를 제외한다), 업무시설 중 오피스텔, 숙박시설 중 생활숙박시설',
      criteriaText:
        '○세대마다 전용면적 85㎡ 이하는 65㎡마다 1대, 85㎡를 초과하는 경우에는 55㎡마다 1대. 다만, 전용면적 합계를 기준으로 산출된 주차대수가 세대(가구, 호 또는 실을 말한다)마다 1대 미만 일 경우 세대(가구, 호 또는 실을 말한다)마다 1대 이상으로 한다.',
    },
    {
      key: '제5-1호',
      uses: ['도시형생활주택'],
      formula: BY_HOUSEHOLDS,
      facilityText: '5-1. 원룸형 도시형 생활주택',
      criteriaText:
        '○세대마다 주차대수 0.6대(세대마다 전용면적이 30㎡ 미만인 경우에는 0.5대를 말한다) 이상으로 한다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○골프장 1홀마다 15대\n○골프연습장 1타석마다 1.5대\n○옥외수영장 정원 15명마다 1.5대\n○관람장 정원 50명마다 1대',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('175'),
      facilityText: '7. 수련시설, 공장(지식산업센터는 제외한다), 발전시설',
      criteriaText:
        '○시설면적 175㎡마다 1대\n(다만, 10만 제곱미터 이상인 첨단산업공 장은 525㎡마다 1대로 한다)',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('200'),
      facilityText: '8. 창고시설',
      criteriaText: '○시설면적 200㎡마다 1대',
    },
    {
      key: '제10호',
      uses: ['지식산업센터'],
      formula: perSqm('150'),
      facilityText: '10. 그 밖의 건축물',
      criteriaText:
        '○시설면적 200㎡마다 1대\n(다만, 「산업집적 활성화 및 공장설립에 관한 법률」에 따른 지식산업센터에 해당되는 건축물은 시설면적 150㎡마다 1대로 한다)',
    },
    {
      key: '제10호-2',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '10. 그 밖의 건축물',
      criteriaText:
        '○시설면적 200㎡마다 1대\n(다만, 「산업집적 활성화 및 공장설립에 관한 법률」에 따른 지식산업센터에 해당되는 건축물은 시설면적 150㎡마다 1대로 한다)',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소ㆍ양수장ㆍ정수장ㆍ대피소ㆍ공중화장실, 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원ㆍ수녀원ㆍ제실 및 사당\n다. 동물 및 식물관련 시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 법령에 특별한 규정이 없으면 「건축법 시행령」 별표 1에 따른 시설물에 따르되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축 또는 설치하려는 경우에는 부설주차장을 설치하지 아니할 수 있다.',
    ),
  ],
})
