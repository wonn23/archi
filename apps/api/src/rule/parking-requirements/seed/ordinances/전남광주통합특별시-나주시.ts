import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  MONASTERY_CONDITION,
  fromDecree,
  perSqmFrom,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 나주시 주차장설치 및 관리 조례 제12조제1항, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 나주시',
  title: '나주시 주차장설치 및 관리 조례',
  serialNo: '2053221',
  promulgationNo: '2341',
  effectiveFrom: '2026-08-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2053221',
  article: '제12조제1항, 영 별표 1',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['다가구주택', '공동주택'],
      exceptUses: ['기숙사'],
      note: '조례 제12조제2항·제4항이 공동주택·다가구주택의 세대당 대수를 따로 정합니다.',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    ...fromDecree('제12조제1항', {without: ['공장']}),
    {
      key: '공장',
      article: '제12조제5항, 영 별표 1',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqmFrom('350', '10000', '500'),
      facilityText: '공장(아파트형은 제외한다)',
      criteriaText:
        '영 별표 1 제7호: 시설면적 350㎡당 1대\n⑤ 영제6조제1항에 따라 시설면적이 1만제곱미터 이상인 공장을 건축하는 경우 부설주차장 설치기준은 시설면적 500㎡ 당 1대로 한다.',
    },
  ],
})
