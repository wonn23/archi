import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  MONASTERY_CONDITION,
  detachedHouse,
  fromDecree,
  perSqmFrom,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 신안군 주차장 설치 및 관리 조례 제12조제2항, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 신안군',
  title: '신안군 주차장 설치 및 관리 조례',
  serialNo: '2018729',
  promulgationNo: '2814',
  effectiveFrom: '2026-08-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2018729',
  article: '제12조제2항, 영 별표 1',
  managementZones: ['계획관리지역', '보전관리지역'],
  reviewConditions: [
    {
      uses: ['단독주택'],
      exceptUses: ['다가구주택'],
      fromSqm: '150',
      belowSqm: '200.01',
      note: '별표 6 제1호는 150㎡ 초과 200㎡ 이하에 두 기준(1대, 1대에 150㎡를 넘는 100㎡당 1대를 더한 대수)을 함께 적고 있습니다. 어느 쪽인지 확인해야 합니다.',
    },
    {
      uses: ['공장'],
      exceptUses: ['지식산업센터'],
      fromSqm: '10000',
      note: '1만㎡ 이상인 공장은 소수점 이하의 끝수를 1대로 봅니다(별표 6 비고 제2호).',
    },
    {
      note: '부설주차장 설치가 부적합하다고 인정되는 섬 지역에는 설치기준을 적용하지 않습니다(별표 6 비고 제1호). 해당하는 섬인지 확인해야 합니다.',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    ...fromDecree('제12조제2항', {without: ['단독주택', '공장']}),
    {
      key: '제1호',
      article: '제12조제2항, 별표 6',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: {...detachedHouse('50', '150', '100'), roundUp: true},
      facilityText: '1. 단독주택(다세대주택을 제외한다)',
      criteriaText:
        '◦시설면적 50㎡초과 200㎡이하 : 1대\n◦시설면적 150㎡초과 : 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수\n비고 2. 소수점 이하의 끝수는 이를 1대로 본다.',
    },
    {
      key: '제2호',
      article: '제12조제2항, 별표 6',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqmFrom('350', '10000', '450'),
      facilityText: '2. 시설면적이 1만㎡ 이상인 공장(아파트형은 제외한다)',
      criteriaText:
        '영 별표 1 제7호: 시설면적 350㎡당 1대\n시설면적 1만㎡ 이상: 시설면적 450㎡당 1대(시설면적/450㎡)\n비고 2. 소수점 이하의 끝수는 이를 1대로 본다.',
    },
  ],
})
