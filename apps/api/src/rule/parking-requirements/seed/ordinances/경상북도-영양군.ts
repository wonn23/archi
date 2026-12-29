import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  MONASTERY_CONDITION,
  fromDecree,
  perSqmFrom,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 영양군 주차장 조례 제14조제1항, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경상북도 영양군',
  title: '영양군 주차장 조례',
  serialNo: '2117271',
  promulgationNo: '2500',
  effectiveFrom: '2026-08-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2117271',
  article: '제14조제1항, 영 별표 1',
  managementZones: [],
  reviewConditions: [MONASTERY_CONDITION],
  items: [
    ...fromDecree('제14조제1항', {without: ['공장']}),
    {
      key: '공장',
      article: '제14조제1항, 별표 9',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqmFrom('350', '10000', '450'),
      facilityText: '공장(아파트형은 제외한다)',
      criteriaText:
        '․시설면적 350제곱미터 당 1대\n(다만, 10,000제곱미터 이상 공장의 경우에는 450제곱미터 당 1대)',
    },
  ],
})
