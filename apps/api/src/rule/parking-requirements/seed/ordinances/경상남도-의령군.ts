import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  MONASTERY_CONDITION,
  fromDecree,
  perSqmFrom,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 의령군 주차장 조례 제14조제3항, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경상남도 의령군',
  title: '의령군 주차장 조례',
  serialNo: '1411963',
  promulgationNo: '2359',
  effectiveFrom: '2026-08-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1411963',
  article: '제14조제3항, 영 별표 1',
  managementZones: [],
  reviewConditions: [MONASTERY_CONDITION],
  items: [
    ...fromDecree('제14조제3항', {without: ['공장']}),
    {
      key: '공장',
      article: '제14조제3항, 별표 8',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: {...perSqmFrom('350', '10000', '450'), roundUp: true},
      facilityText: '공장(아파트형은 제외한다)',
      criteriaText:
        '· 시설면적 350제곱미터당 1대\n(다만, 1만제곱미터 이상 공장의 경우에는 450제곱미터당 1대)\n비고 : 소수점 이하의 끝수는 이를 1대로 본다.',
    },
  ],
})
