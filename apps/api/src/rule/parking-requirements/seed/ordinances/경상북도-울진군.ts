import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  MONASTERY_CONDITION,
  fromDecree,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 울진군주차장조례 제13조, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경상북도 울진군',
  title: '울진군주차장조례',
  serialNo: '2040255',
  promulgationNo: '2755',
  effectiveFrom: '2026-08-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2040255',
  article: '제13조, 영 별표 1',
  managementZones: [],
  reviewConditions: [MONASTERY_CONDITION],
  items: [
    ...fromDecree('제13조', {without: ['공장']}),
    {
      key: '단서(공장)',
      article: '제13조',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('525'),
      facilityText: '공장(아파트형은 제외한다)',
      criteriaText:
        '다만, 영 제6조제1항 별표1 제7호 중 공장(아파트형은 제외한다) 부설주자창은 시설면적 525제곱미터 당 1대로 한다.',
    },
  ],
})
