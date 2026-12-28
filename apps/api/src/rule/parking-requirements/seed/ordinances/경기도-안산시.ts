import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  INDUSTRIAL,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  NO_EXEMPTION_CONDITION,
  SEATED,
  detachedHouse,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 안산시 주차장 조례 제15조제1항, 별표 5. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 안산시',
  title: '안산시 주차장 조례',
  serialNo: '2126431',
  promulgationNo: '3098',
  effectiveFrom: '2026-04-29',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2126431',
  article: '제15조제1항, 별표 5',
  managementZones: [],
  reviewConditions: [
    {
      uses: ['생활숙박시설'],
      note: '생활숙박시설은 면적 기준과 호실당 0.7대 중 많은 쪽을 적용합니다. 호실 수를 확인해야 합니다.',
    },
    NO_EXEMPTION_CONDITION,
  ],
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
        '2. 문화 및 집회시설(관람장은 제외한다),종교시설, 판매시설, 운수시설, 의료시설(정신병원․요양 병원 및 격리병원은 제외한다), 운동시설(골 프장․골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '시설면적 100㎡당 1대',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: [...ALL_PUBLIC_NEIGHBORHOOD, '생활숙박시설'],
      formula: perSqm('134'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법시행령」별표 1 제3호 바목 및 사목은 제외한다), 제2종 근린 생활시설, 숙박시설',
      criteriaText:
        '1. 시설면적 134㎡당 1대\n2. 숙박시설 중 생활숙박시설은 100㎡당 1대 또는 호실 당 0.7대로 하며 이중 주차대수가 많은 것을 적용한다.',
    },
    {
      key: '제3호-2',
      uses: ['생활숙박시설'],
      formula: perSqm('100'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법시행령」별표 1 제3호 바목 및 사목은 제외한다), 제2종 근린 생활시설, 숙박시설',
      criteriaText:
        '1. 시설면적 134㎡당 1대\n2. 숙박시설 중 생활숙박시설은 100㎡당 1대 또는 호실 당 0.7대로 하며 이중 주차대수가 많은 것을 적용한다.',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '87'),
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '시설면적 50㎡ 초과 150㎡ 이하 : 1대\n시설면적 150㎡ 초과의 경우에는 1대에 87㎡당 1대를 더한 대수',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사는 제외한다), 업무 시설 중 오피스텔',
      criteriaText:
        '1. 주택의 전용면적의 합계를 기준으로 하여 다음 표에서 정하는 면적당 대수의 비율로 산정한 주차대수(소수 이하의 끝수는 1대로 본다)이상의 주차장을 설치하되, 세대당 주차대수가 1대 이상이 되도록 하여야 한다. (다만, 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따르며, 호실별로 구분되는 경우 호실당 전용면적이 60제곱미터 이하인 경우 0.7대 이상으로 한다)',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '골프장의 경우에는 1홀당 15대,\n골프연습장의 경우에는 1타석당 1.5대,\n옥외수영장의 경우에는 정원 10인당 1대,\n관람장의 경우에는 정원 70인당 1대',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('250'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '시설면적 250㎡당 1대',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('300'),
      facilityText: '8. 창고시설',
      criteriaText: '시설면적 300㎡당 1대',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '9. 학생용 기숙사',
      criteriaText: '시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제10호',
      uses: ['데이터센터'],
      formula: perSqm('300'),
      facilityText: '10. 방송통신시설 중 데이터센터',
      criteriaText: '시설면적 300㎡당 1대(시설면적/300㎡)',
    },
    {
      key: '제11호',
      uses: ['지식산업센터'],
      formula: perSqm('150'),
      facilityText: '11. 그 밖의 건축물',
      criteriaText:
        '1. 공장(아파트형) : 시설면적 150㎡당 1대\n2. 공장(아파트형)을 제외한 그 밖의 건축물: 시설면적 200㎡당 1대\n1. 「장애인·노인·임산부 등의 편의증진 보장에 관한 법률 시행령」 제4조에 따라 장애인전용주차구획을 설치하여야 하는 시설물에는 부설주차장의 설치기준상 부설주차장주차대수의 4퍼센트 이상의 범위 안에서 장애인전용주차구획으로 구분·설치하여야 한다. 다만, 부설주차장의 설치기준상 부설주차장의 주차대수가 10대 미만인 경우에는 그러하지 아니하다.(소수점 이하의 끝수는 1로 본다)',
    },
    {
      key: '제11호-2',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '11. 그 밖의 건축물',
      criteriaText:
        '1. 공장(아파트형) : 시설면적 150㎡당 1대\n2. 공장(아파트형)을 제외한 그 밖의 건축물: 시설면적 200㎡당 1대\n1. 「장애인·노인·임산부 등의 편의증진 보장에 관한 법률 시행령」 제4조에 따라 장애인전용주차구획을 설치하여야 하는 시설물에는 부설주차장의 설치기준상 부설주차장주차대수의 4퍼센트 이상의 범위 안에서 장애인전용주차구획으로 구분·설치하여야 한다. 다만, 부설주차장의 설치기준상 부설주차장의 주차대수가 10대 미만인 경우에는 그러하지 아니하다.(소수점 이하의 끝수는 1로 본다)',
    },
  ],
})
