import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  MONASTERY_CONDITION,
  fromDecree,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 상주시 주차장 조례 제14조의2제1항, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경상북도 상주시',
  title: '상주시 주차장 조례',
  serialNo: '2178211',
  promulgationNo: '1785',
  effectiveFrom: '2026-10-12',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2178211',
  article: '제14조의2제1항, 영 별표 1',
  managementZones: [],
  reviewConditions: [MONASTERY_CONDITION],
  items: [
    ...fromDecree('제14조의2제1항', {without: ['공장']}),
    {
      key: '단서(공장)',
      article: '제14조의2제1항',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('525'),
      facilityText: '공장(아파트형은 제외한다)',
      criteriaText:
        '다만, 영 별표 1 제7호 중 공장(아파트형은 제외한다)부설주차장은 시설면적 525제곱미터 당 1대로 한다.',
    },
  ],
})
