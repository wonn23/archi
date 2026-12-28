import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  MONASTERY_CONDITION,
  fromDecree,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 단양군 주차장 조례 제14조, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '충청북도 단양군',
  title: '단양군 주차장 조례',
  serialNo: '2175103',
  promulgationNo: '2990',
  effectiveFrom: '2026-10-02',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2175103',
  article: '제14조, 영 별표 1',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['단독주택'],
      zones: ALL_MANAGEMENT_ZONES,
      belowSqm: '150.01',
      note: '관리지역의 150㎡ 이하 단독주택은 주차장을 설치하지 않을 수 있습니다(조례 제14조 단서).',
    },
    MONASTERY_CONDITION,
  ],
  items: [...fromDecree('제14조')],
})
