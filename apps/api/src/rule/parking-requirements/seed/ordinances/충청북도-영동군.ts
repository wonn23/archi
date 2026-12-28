import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  MONASTERY_CONDITION,
  fromDecree,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 영동군 주차장 운영 조례 제16조제1항, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '충청북도 영동군',
  title: '영동군 주차장 운영 조례',
  serialNo: '1950603',
  promulgationNo: '3087',
  effectiveFrom: '2026-08-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1950603',
  article: '제16조제1항, 영 별표 1',
  managementZones: [],
  reviewConditions: [MONASTERY_CONDITION],
  items: [
    ...fromDecree('제16조제1항', {without: ['공장']}),
    {
      key: '단서(공장)',
      article: '제16조제1항',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('450'),
      facilityText: '공장(아파트형은 제외한다)',
      criteriaText:
        '다만, 공장을 건축하는 경우에는 시설면적 450제곱미터 당 1대로 한다.',
    },
  ],
})
