import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  MONASTERY_CONDITION,
  fromDecree,
  perSqmFrom,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 보은군 주차장 조례 제16조제1항, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '충청북도 보은군',
  title: '보은군 주차장 조례',
  serialNo: '2115451',
  promulgationNo: '3581',
  effectiveFrom: '2026-08-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2115451',
  article: '제16조제1항, 영 별표 1',
  managementZones: [],
  reviewConditions: [MONASTERY_CONDITION],
  items: [
    ...fromDecree('제16조제1항', {without: ['공장']}),
    {
      key: '공장',
      article: '제16조제1항, 영 별표 1',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqmFrom('350', '10000', '600'),
      facilityText: '공장(아파트형은 제외한다)',
      criteriaText:
        '영 별표 1 제7호: 시설면적 350㎡당 1대\n다만, 시설면적이 1만제곱미터 이상인 공장을 건축하는 경우 부설주차장 설치기준은 시설면적 600㎡당 1대로 한다.',
    },
  ],
})
