import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  MONASTERY_CONDITION,
  fromDecree,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 서천군 주차장 조례 제14조, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '충청남도 서천군',
  title: '서천군 주차장 조례',
  serialNo: '1884647',
  promulgationNo: '2907',
  effectiveFrom: '2026-08-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1884647',
  article: '제14조, 영 별표 1',
  managementZones: [],
  reviewConditions: [MONASTERY_CONDITION],
  items: [
    ...fromDecree('제14조', {without: ['공장']}),
    {
      key: '단서(공장)',
      article: '제14조',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('525'),
      facilityText: '공장(아파트형은 제외한다)',
      criteriaText:
        '다만, 공장은 시설면적 525제곱미터당 1대의 부설주차장을 설치하여야 한다.',
    },
  ],
})
