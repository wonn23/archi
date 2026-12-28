import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  MONASTERY_CONDITION,
  fromDecree,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 예산군 주차장 설치 조례 제16조제1항, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '충청남도 예산군',
  title: '예산군 주차장 설치 조례',
  serialNo: '2032883',
  promulgationNo: '3054',
  effectiveFrom: '2026-08-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2032883',
  article: '제16조제1항, 영 별표 1',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      exceptUses: ['단독주택', '공동주택'],
      note: '조례 제16조제1항은 시행령 별표 1로 산정한 대수의 2분의 1 이상으로 정합니다. 끝수를 2분의 1을 곱하기 전에 처리하는지 뒤에 처리하는지는 정하지 않아 1대 차이가 날 수 있습니다.',
    },
    {
      uses: ['공장'],
      exceptUses: ['지식산업센터'],
      note: '공장은 설치기준의 2분의 1 범위에서 더 완화할 수 있습니다(조례 제16조제1항 단서).',
    },
    {
      uses: ['다중주택'],
      note: '다중주택은 전용면적의 합계를 기준으로 산정합니다(조례 제16조제2항제1호).',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    ...fromDecree('제16조제1항', {
      without: [
        '단독주택',
        '다가구주택',
        '공동주택',
        '오피스텔',
        '골프장',
        '골프연습장',
        '옥외수영장',
        '관람장',
      ],
      multiplier: '1/2',
    }),
    ...fromDecree('제16조제2항', {keys: ['제4호', '제5호']}),
    ...fromDecree('제16조제1항', {keys: ['제6호']}),
  ],
})
