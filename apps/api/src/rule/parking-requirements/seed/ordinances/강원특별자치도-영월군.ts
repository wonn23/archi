import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  MONASTERY_CONDITION,
  fromDecree,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 영월군 주차장 설치 및 관리 조례 제29조제2항, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '강원특별자치도 영월군',
  title: '영월군 주차장 설치 및 관리 조례',
  serialNo: '1869037',
  promulgationNo: '2855',
  effectiveFrom: '2026-08-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1869037',
  article: '제29조제2항, 영 별표 1',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['공장'],
      exceptUses: ['지식산업센터'],
      fromSqm: '10000',
      note: '시설면적 1만㎡ 이상인 공장은 설치기준을 2분의 1로 완화합니다(조례 제29조제2항제1호).',
    },
    {
      uses: ['공동주택'],
      exceptUses: ['기숙사'],
      note: '공동주택은 주택건설기준에 따른 대수의 1.3배 이상으로 합니다(조례 제29조제2항제2호).',
    },
    {
      uses: ['단독주택'],
      exceptUses: ['다가구주택'],
      zones: ALL_MANAGEMENT_ZONES,
      belowSqm: '100',
      note: '관리지역의 100㎡ 미만 단독주택은 부설주차장을 설치하지 않을 수 있습니다(조례 제29조제1항 단서).',
    },
    {
      uses: ['창고시설', '동물 및 식물 관련 시설'],
      zones: ALL_MANAGEMENT_ZONES,
      note: '관리지역의 축사, 농업·임업용 시설은 부설주차장을 설치하지 않을 수 있습니다(조례 제29조제1항 단서). 해당하는 시설인지 확인해야 합니다.',
    },
    MONASTERY_CONDITION,
  ],
  items: [...fromDecree('제29조제2항')],
})
