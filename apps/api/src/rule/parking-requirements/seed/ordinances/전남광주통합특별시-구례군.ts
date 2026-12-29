import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  MONASTERY_CONDITION,
  fromDecree,
  perSqmFrom,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 구례군 주차장 조례 제12조의2제1항, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 구례군',
  title: '구례군 주차장 조례',
  serialNo: '2022261',
  promulgationNo: '2637',
  effectiveFrom: '2026-08-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2022261',
  article: '제12조의2제1항, 영 별표 1',
  managementZones: [],
  reviewConditions: [MONASTERY_CONDITION],
  items: [
    ...fromDecree('제12조의2제1항', {without: ['공장']}),
    {
      key: '제1호',
      article: '제12조의2제1항, 별표 7',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: {...perSqmFrom('350', '10000', '450'), roundUp: true},
      facilityText: '공장(아파트형은 제외한다)',
      criteriaText:
        '시설면적 350제곱미터당 1대\n(다만, 1만제곱미터 이상 공장의 경우에는 450제곱미터당 1대)\n비고 : 소수점 이하의 끝수는 이를 1대로 본다.',
    },
  ],
})
