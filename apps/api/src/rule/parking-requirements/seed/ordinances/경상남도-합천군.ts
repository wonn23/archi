import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  MONASTERY_CONDITION,
  detachedHouse,
  fromDecree,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 합천군 주차장 설치 및 관리 조례 제13조, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경상남도 합천군',
  title: '합천군 주차장 설치 및 관리 조례',
  serialNo: '2123745',
  promulgationNo: '2918',
  effectiveFrom: '2026-08-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2123745',
  article: '제13조, 영 별표 1',
  managementZones: [],
  reviewConditions: [MONASTERY_CONDITION],
  items: [
    ...fromDecree('제13조', {without: ['단독주택']}),
    {
      key: '단서(단독주택)',
      article: '제13조',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('100', '150', '100'),
      facilityText: '단독주택(다가구주택을 제외한다)',
      criteriaText:
        '다만, 영 제6조제1항 별표 1의 4호 단독주택(다가구주택을 제외한다)의 설치기준 란 중 "시설면적 50㎡ 초과 150㎡ 이하: 1대"를 "시설면적 100㎡ 초과 150㎡ 이하: 1대"로 한다.\n영 별표 1 제4호: 시설면적 150㎡ 초과: 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수',
    },
  ],
})
