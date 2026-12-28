import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  MONASTERY_CONDITION,
  fromDecree,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 함양군 주차장 설치 및 관리 조례 제19조, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경상남도 함양군',
  title: '함양군 주차장 설치 및 관리 조례',
  serialNo: '2119253',
  promulgationNo: '2831',
  effectiveFrom: '2026-08-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2119253',
  article: '제19조, 영 별표 1',
  managementZones: [],
  reviewConditions: [
    {
      uses: ['공장'],
      exceptUses: ['지식산업센터'],
      fromSqm: '10000',
      note: '시설면적 1만㎡ 이상인 공장은 390㎡당 1대로 할 수 있습니다(조례 제19조 단서).',
    },
    MONASTERY_CONDITION,
  ],
  items: [...fromDecree('제19조')],
})
