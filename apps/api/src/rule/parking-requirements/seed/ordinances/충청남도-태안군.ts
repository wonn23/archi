import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  MONASTERY_CONDITION,
  fromDecree,
  perSqmFrom,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 태안군 주차장 조례 제13조, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '충청남도 태안군',
  title: '태안군 주차장 조례',
  serialNo: '2092329',
  promulgationNo: '1951',
  effectiveFrom: '2026-08-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2092329',
  article: '제13조, 영 별표 1',
  managementZones: [],
  reviewConditions: [MONASTERY_CONDITION],
  items: [
    ...fromDecree('제13조', {without: ['공장']}),
    {
      key: '공장',
      article: '제13조, 영 별표 1',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqmFrom('350', '10000', '500'),
      facilityText: '공장(아파트형은 제외한다)',
      criteriaText:
        '영 별표 1 제7호: 시설면적 350㎡당 1대\n다만, 시행령 제6조제1항 단서에 따라 시설면적이 1만제곱미터 이상인 공장을 건축하는 경우에는 시설면적 500제곱미터당 1대로 한다.',
    },
  ],
})
