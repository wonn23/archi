import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  MONASTERY_CONDITION,
  byBands,
  fromDecree,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 제천시 주차장 설치 및 관리 조례 제15조의3제1항, 영 별표 1. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '충청북도 제천시',
  title: '제천시 주차장 설치 및 관리 조례',
  serialNo: '2115437',
  promulgationNo: '2180',
  effectiveFrom: '2026-08-28',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2115437',
  article: '제15조의3제1항, 영 별표 1',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['다중주택', '숙박시설'],
      note: '가구(실)·호실당 대수(다중주택 0.7대, 숙박시설 1.2대, 60㎡ 이하 호실 1대)로 산정한 값과 시행령 기준 가운데 많은 쪽을 적용합니다(조례 제15조의3제1항). 호실 수를 확인해야 합니다.',
    },
    {
      zones: ALL_MANAGEMENT_ZONES,
      belowSqm: '2000',
      note: '관리지역에서는 연면적 2,000㎡ 미만 시설물이 설치대상에서 빠질 수 있습니다(조례 제15조제2항).',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    ...fromDecree('제15조의3제1항', {
      without: ['공장', '의료시설', '운동시설', '목욕장'],
    }),
    {
      key: '제1호',
      article: '제15조의3제2항',
      uses: ['의료시설'],
      excludedUses: ['정신병원', '요양병원', '격리병원'],
      formula: perSqm('100'),
      facilityText: '의료시설(정신병원ㆍ요양병원 및 격리병원을 제외한다)',
      criteriaText: '시설면적 100제곱미터당 1대',
    },
    {
      key: '제2호',
      article: '제15조의3제2항',
      uses: ['운동시설'],
      excludedUses: ['골프장', '골프연습장', '옥외수영장'],
      formula: perSqm('100'),
      facilityText: '운동시설(골프장ㆍ골프연습장 및 옥외수영장을 제외한다)',
      criteriaText: '시설면적 100제곱미터당 1대',
    },
    {
      key: '제3호',
      article: '제15조의3제2항',
      uses: ['목욕장'],
      formula: perSqm('150'),
      facilityText: '제1종 근린생활시설(목욕장)',
      criteriaText: '시설면적 150제곱미터당 1대',
    },
    {
      key: '본문(공장)',
      article: '제15조의3제3항',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: byBands(
        {overSqm: '0', baseSpaces: '0', sqmPerSpace: '350'},
        {overSqm: '10000', baseSpaces: '10000/350', sqmPerSpace: '450'},
      ),
      facilityText: '공장',
      criteriaText:
        '영 제6조제1항제6호에 따라 시설면적이 1만제곱미터까지의 공장을 건축하는 경우 부설주차장은 350제곱미터당 1대, 1만제곱미터 이상인 경우 1만제곱미터 초과분에 대해 450제곱미터당 1대를 더하여 설치한다.',
    },
  ],
})
