import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  MONASTERY_CONDITION,
  fromDecree,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 부안군 주차장 조례 제11조제2항, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '전북특별자치도 부안군',
  title: '부안군 주차장 조례',
  serialNo: '2091451',
  promulgationNo: '2999',
  effectiveFrom: '2026-08-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2091451',
  article: '제11조제2항, 영 별표 1',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['공장'],
      exceptUses: ['지식산업센터'],
      fromSqm: '10000',
      note: '시설면적 1만㎡ 이상인 공장은 450㎡마다 1대로 완화할 수 있습니다(조례 제11조제2항 단서).',
    },
    MONASTERY_CONDITION,
  ],
  items: [...fromDecree('제11조제2항')],
})
