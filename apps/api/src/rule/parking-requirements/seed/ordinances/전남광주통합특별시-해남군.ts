import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  fromDecree,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 해남군 주차장 조례 제20조제1항, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 해남군',
  title: '해남군 주차장 조례',
  serialNo: '2118387',
  promulgationNo: '3484',
  effectiveFrom: '2026-08-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2118387',
  article: '제20조제1항, 영 별표 1',
  managementZones: [],
  reviewConditions: [
    {
      uses: MULTI_HOUSEHOLD,
      exceptUses: ['기숙사'],
      note: '조례 제20조제1항이 다가구주택·공동주택·오피스텔의 기준을 따로 정하지만 법제처 원문에 그림으로만 실려 있어 옮기지 못했습니다.',
    },
    MONASTERY_CONDITION,
  ],
  items: [...fromDecree('제20조제1항')],
})
