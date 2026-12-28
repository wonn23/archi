import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  MONASTERY_CONDITION,
  fromDecree,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 평창군 주차장 설치 및 관리 조례 제12조제2항, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '강원특별자치도 평창군',
  title: '평창군 주차장 설치 및 관리 조례',
  serialNo: '2046555',
  promulgationNo: '3044',
  effectiveFrom: '2026-08-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2046555',
  article: '제12조제2항, 영 별표 1',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['단독주택'],
      exceptUses: ['다가구주택'],
      belowSqm: '100',
      note: '100㎡ 미만 단독주택은 부설주차장을 설치하지 않을 수 있습니다(조례 제12조제2항 단서).',
    },
    {
      uses: ['창고시설'],
      note: '농업·임업용 창고은 부설주차장을 설치하지 않을 수 있습니다(조례 제12조제2항 단서). 해당하는 시설인지 확인해야 합니다.',
    },
    MONASTERY_CONDITION,
  ],
  items: [...fromDecree('제12조제2항')],
})
