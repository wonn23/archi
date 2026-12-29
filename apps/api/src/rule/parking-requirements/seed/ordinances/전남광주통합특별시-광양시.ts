import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  fromDecree,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 광양시 주차장 조례 제11조, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 광양시',
  title: '광양시 주차장 조례',
  serialNo: '1988175',
  promulgationNo: '2182',
  effectiveFrom: '2026-08-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1988175',
  article: '제11조, 영 별표 1',
  managementZones: [],
  reviewConditions: [
    {
      uses: MULTI_HOUSEHOLD,
      exceptUses: ['기숙사'],
      note: '4가구(세대·호) 이상이면서 연면적 200㎡ 이상이면 가구(세대·호)당 1대로 산정한 대수와 비교해 많은 쪽을 적용합니다(조례 제11조제1호).',
    },
    MONASTERY_CONDITION,
  ],
  items: [...fromDecree('제11조')],
})
