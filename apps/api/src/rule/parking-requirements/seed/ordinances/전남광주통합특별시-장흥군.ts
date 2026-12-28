import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  MONASTERY_CONDITION,
  fromDecree,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 장흥군 주차장설치 및 관리 조례 제16조제1항, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 장흥군',
  title: '장흥군 주차장설치 및 관리 조례',
  serialNo: '1986953',
  promulgationNo: '2733',
  effectiveFrom: '2026-08-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1986953',
  article: '제16조제1항, 영 별표 1',
  managementZones: [],
  reviewConditions: [
    {
      uses: ['공장'],
      exceptUses: ['지식산업센터'],
      fromSqm: '10000',
      note: '시설면적 1만㎡ 이상인 공장은 설치기준을 2분의 1의 범위에서 완화할 수 있습니다(조례 제16조제1항 단서).',
    },
    MONASTERY_CONDITION,
  ],
  items: [...fromDecree('제16조제1항')],
})
