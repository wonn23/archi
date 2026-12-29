import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  MONASTERY_CONDITION,
  fromDecree,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 청양군 주차장 설치 조례 제16조제1항, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '충청남도 청양군',
  title: '청양군 주차장 설치 조례',
  serialNo: '2194697',
  promulgationNo: '3019',
  effectiveFrom: '2026-12-15',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2194697',
  article: '제16조제1항, 영 별표 1',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['창고시설', '동물 및 식물 관련 시설'],
      note: '축사, 가축용 운동시설·창고, 버섯 재배사, 온실은 부설주차장을 설치하지 않을 수 있습니다(조례 제16조제2항). 해당하는 시설인지 확인해야 합니다.',
    },
    {
      uses: ['단독주택'],
      zones: ALL_MANAGEMENT_ZONES,
      belowSqm: '150.01',
      exceptUses: ['다가구주택'],
      note: '도시계획지역 밖의 단독주택(다가구주택 제외)은 시설면적 75㎡ 초과 150㎡ 이하일 때 1대입니다(조례 제17조 단서).',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    ...fromDecree('제16조제1항', {without: ['공장']}),
    {
      key: '단서(공장)',
      article: '제16조제1항',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('500'),
      facilityText: '공장(아파트형은 제외한다)',
      criteriaText: '다만, 공장부설주차장의 설치기준은 500㎡당 1대로 한다.',
    },
  ],
})
