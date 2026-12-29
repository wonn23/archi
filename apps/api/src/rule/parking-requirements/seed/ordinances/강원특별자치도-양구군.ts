import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  MONASTERY_CONDITION,
  fromDecree,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 양구군 주차장 설치 및 관리조례 제17조제2항, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '강원특별자치도 양구군',
  title: '양구군 주차장 설치 및 관리조례',
  serialNo: '2124015',
  promulgationNo: '2887',
  effectiveFrom: '2026-08-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2124015',
  article: '제17조제2항, 영 별표 1',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['단독주택'],
      exceptUses: ['다가구주택'],
      belowSqm: '100',
      note: '100㎡ 미만 단독주택은 부설주차장을 설치하지 않을 수 있습니다(조례 제17조제2항 단서).',
    },
    {
      uses: ['창고시설', '동물 및 식물 관련 시설'],
      note: '축사, 농업·임업용 시설은 부설주차장을 설치하지 않을 수 있습니다(조례 제17조제2항 단서). 해당하는 시설인지 확인해야 합니다.',
    },
    {
      zones: ALL_MANAGEMENT_ZONES,
      note: '관리지역에서는 시행령 기준을 2분의 1 완화하여 설치할 수 있습니다(조례 제17조제3항).',
    },
    MONASTERY_CONDITION,
  ],
  items: [...fromDecree('제17조제2항')],
})
