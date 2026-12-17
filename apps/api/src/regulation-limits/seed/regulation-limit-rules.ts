/**
 * 건폐율·용적률 규칙 시드. 2026-12-17 AI(Claude)가 법제처 API로 받은 원문에서 추출하고 원문과 대조했다(SOURCE_CHECKED).
 * 실무자가 원문과 다시 대조해 승인하면 DB에서 verificationStatus를 APPROVED로 바꾼다.
 * 각 조의 완화·특례 항(영 제84조제4항 이하, 제85조제3항 이하, 조례 제64조제3항 등)은 아직 규칙으로 만들지 않았다.
 */
import {NATIONAL_JURISDICTION} from '@/regulation-limits/utils/rules'
import type {RegulationLimitRuleSeed} from './seed-types'

const DECREE_TITLE = '국토의 계획 및 이용에 관한 법률 시행령'
// 2026.12.3. 시행본에서 확인했다. 그 전 시행본은 확인하지 않았으므로 기준일이 그보다 앞이면 규칙 없음(검토필요)이 된다.
const DECREE_EFFECTIVE_FROM = '2026-12-03'
const decreeUrl = (article: number) =>
  `https://www.law.go.kr/법령/${encodeURIComponent(DECREE_TITLE)}/제${article}조`

const KIMCHEON = {
  title: '김천시 도시계획 조례',
  jurisdictionCode: '47150',
  url: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2112719',
  officialId: '2112719', // 자치법규일련번호
  promulgationNo: '1696',
  effectiveFrom: '2026-02-26',
}

/** 영 제84조제1항·제85조제1항 각 호 (호 번호 = 용도지역 순서) */
const DECREE_ITEMS = [
  {
    zone: '제1종전용주거지역',
    no: 1,
    bc: '50',
    bcText: '1. 제1종전용주거지역 : 50퍼센트 이하',
    farMin: '50',
    farMax: '100',
    farText: '1. 제1종전용주거지역 : 50퍼센트 이상 100퍼센트 이하',
  },
  {
    zone: '제2종전용주거지역',
    no: 2,
    bc: '50',
    bcText: '2. 제2종전용주거지역 : 50퍼센트 이하',
    farMin: '50',
    farMax: '150',
    farText: '2. 제2종전용주거지역 : 50퍼센트 이상 150퍼센트 이하',
  },
  {
    zone: '제1종일반주거지역',
    no: 3,
    bc: '60',
    bcText: '3. 제1종일반주거지역 : 60퍼센트 이하',
    farMin: '100',
    farMax: '200',
    farText: '3. 제1종일반주거지역 : 100퍼센트 이상 200퍼센트 이하',
  },
  {
    zone: '제2종일반주거지역',
    no: 4,
    bc: '60',
    bcText: '4. 제2종일반주거지역 : 60퍼센트 이하',
    farMin: '100',
    farMax: '250',
    farText: '4. 제2종일반주거지역 : 100퍼센트 이상 250퍼센트 이하',
  },
  {
    zone: '제3종일반주거지역',
    no: 5,
    bc: '50',
    bcText: '5. 제3종일반주거지역 : 50퍼센트 이하',
    farMin: '100',
    farMax: '300',
    farText: '5. 제3종일반주거지역 : 100퍼센트 이상 300퍼센트 이하',
  },
  {
    zone: '준주거지역',
    no: 6,
    bc: '70',
    bcText: '6. 준주거지역 : 70퍼센트 이하',
    farMin: '200',
    farMax: '500',
    farText: '6. 준주거지역 : 200퍼센트 이상 500퍼센트 이하',
  },
  {
    zone: '중심상업지역',
    no: 7,
    bc: '90',
    bcText: '7. 중심상업지역 : 90퍼센트 이하',
    farMin: '200',
    farMax: '1500',
    farText: '7. 중심상업지역 : 200퍼센트 이상 1천500퍼센트 이하',
  },
  {
    zone: '일반상업지역',
    no: 8,
    bc: '80',
    bcText: '8. 일반상업지역 : 80퍼센트 이하',
    farMin: '200',
    farMax: '1300',
    farText: '8. 일반상업지역 : 200퍼센트 이상 1천300퍼센트 이하',
  },
  {
    zone: '근린상업지역',
    no: 9,
    bc: '70',
    bcText: '9. 근린상업지역 : 70퍼센트 이하',
    farMin: '200',
    farMax: '900',
    farText: '9. 근린상업지역 : 200퍼센트 이상 900퍼센트 이하',
  },
  {
    zone: '유통상업지역',
    no: 10,
    bc: '80',
    bcText: '10. 유통상업지역 : 80퍼센트 이하',
    farMin: '200',
    farMax: '1100',
    farText: '10. 유통상업지역 : 200퍼센트 이상 1천100퍼센트 이하',
  },
  {
    zone: '전용공업지역',
    no: 11,
    bc: '70',
    bcText: '11. 전용공업지역 : 70퍼센트 이하',
    farMin: '150',
    farMax: '300',
    farText: '11. 전용공업지역 : 150퍼센트 이상 300퍼센트 이하',
  },
  {
    zone: '일반공업지역',
    no: 12,
    bc: '70',
    bcText: '12. 일반공업지역 : 70퍼센트이하',
    farMin: '150',
    farMax: '350',
    farText: '12. 일반공업지역 : 150퍼센트 이상 350퍼센트 이하',
  },
  {
    zone: '준공업지역',
    no: 13,
    bc: '70',
    bcText: '13. 준공업지역 : 70퍼센트 이하',
    farMin: '150',
    farMax: '400',
    farText: '13. 준공업지역 : 150퍼센트 이상 400퍼센트 이하',
  },
  {
    zone: '보전녹지지역',
    no: 14,
    bc: '20',
    bcText: '14. 보전녹지지역 : 20퍼센트 이하',
    farMin: '50',
    farMax: '80',
    farText: '14. 보전녹지지역 : 50퍼센트 이상 80퍼센트 이하',
  },
  {
    zone: '생산녹지지역',
    no: 15,
    bc: '20',
    bcText: '15. 생산녹지지역 : 20퍼센트 이하',
    farMin: '50',
    farMax: '100',
    farText: '15. 생산녹지지역 : 50퍼센트 이상 100퍼센트 이하',
  },
  {
    zone: '자연녹지지역',
    no: 16,
    bc: '20',
    bcText: '16. 자연녹지지역 : 20퍼센트 이하',
    farMin: '50',
    farMax: '100',
    farText: '16. 자연녹지지역 : 50퍼센트 이상 100퍼센트 이하',
  },
  {
    zone: '보전관리지역',
    no: 17,
    bc: '20',
    bcText: '17. 보전관리지역 : 20퍼센트 이하',
    farMin: '50',
    farMax: '80',
    farText: '17. 보전관리지역 : 50퍼센트 이상 80퍼센트 이하',
  },
  {
    zone: '생산관리지역',
    no: 18,
    bc: '20',
    bcText: '18. 생산관리지역 : 20퍼센트 이하',
    farMin: '50',
    farMax: '80',
    farText: '18. 생산관리지역 : 50퍼센트 이상 80퍼센트 이하',
  },
  {
    zone: '계획관리지역',
    no: 19,
    bc: '40',
    bcText: '19. 계획관리지역 : 40퍼센트 이하',
    farMin: '50',
    farMax: '100',
    farText: '19. 계획관리지역 : 50퍼센트 이상 100퍼센트 이하',
  },
  {
    zone: '농림지역',
    no: 20,
    bc: '20',
    bcText: '20. 농림지역 : 20퍼센트 이하',
    farMin: '50',
    farMax: '80',
    farText: '20. 농림지역 : 50퍼센트 이상 80퍼센트 이하',
  },
  {
    zone: '자연환경보전지역',
    no: 21,
    bc: '20',
    bcText: '21. 자연환경보전지역 : 20퍼센트 이하',
    farMin: '50',
    farMax: '80',
    farText: '21. 자연환경보전지역 : 50퍼센트 이상 80퍼센트 이하',
  },
]

/** 김천시 도시계획 조례 제59조·제64조제1항 각 호 */
const KIMCHEON_ITEMS: Array<{
  zone: string
  no: number
  bc: string
  bcText: string
  bcCondition?: string
  far: string
  farText: string
  farCondition?: string
}> = [
  {
    zone: '제1종전용주거지역',
    no: 1,
    bc: '30',
    bcText: '1. 제1종전용주거지역 : 30퍼센트 이하',
    far: '80',
    farText: '1. 제1종전용주거지역 : 80퍼센트 이하',
  },
  {
    zone: '제2종전용주거지역',
    no: 2,
    bc: '40',
    bcText: '2. 제2종전용주거지역 : 40퍼센트 이하',
    far: '120',
    farText: '2. 제2종전용주거지역 : 120퍼센트 이하',
  },
  {
    zone: '제1종일반주거지역',
    no: 3,
    bc: '60',
    bcText: '3. 제1종일반주거지역 : 60퍼센트 이하',
    far: '200',
    farText: '3. 제1종일반주거지역 : 200퍼센트 이하',
  },
  {
    zone: '제2종일반주거지역',
    no: 4,
    bc: '60',
    bcText: '4. 제2종일반주거지역 : 60퍼센트 이하',
    far: '250',
    farText: '4. 제2종일반주거지역 : 250퍼센트 이하 <단서삭제 2007.3.2>',
  },
  {
    zone: '제3종일반주거지역',
    no: 5,
    bc: '50',
    bcText: '5. 제3종일반주거지역 : 50퍼센트 이하',
    far: '300',
    farText: '5. 제3종일반주거지역 : 300퍼센트 이하',
  },
  {
    zone: '준주거지역',
    no: 6,
    bc: '70',
    bcText: '6. 준주거지역 : 70퍼센트 이하',
    far: '500',
    farText: '6. 준주거지역 : 500퍼센트 이하',
  },
  {
    zone: '중심상업지역',
    no: 7,
    bc: '90',
    bcText: '7. 중심상업지역 : 90퍼센트 이하',
    far: '1300',
    farText: '7. 중심상업지역 : 1,300퍼센트 이하',
  },
  {
    zone: '일반상업지역',
    no: 8,
    bc: '80',
    bcText: '8. 일반상업지역 : 80퍼센트 이하',
    far: '1300',
    farText: '8. 일반상업지역 : 1,300퍼센트 이하',
  },
  {
    zone: '근린상업지역',
    no: 9,
    bc: '70',
    bcText: '9. 근린상업지역 : 70퍼센트 이하',
    far: '700',
    farText: '9. 근린상업지역 : 700퍼센트 이하',
  },
  {
    zone: '유통상업지역',
    no: 10,
    bc: '70',
    bcText: '10. 유통상업지역 : 70퍼센트 이하',
    far: '700',
    farText: '10. 유통상업지역 : 700퍼센트 이하',
  },
  {
    zone: '전용공업지역',
    no: 11,
    bc: '70',
    bcText: '11. 전용공업지역 : 70퍼센트 이하',
    far: '300',
    farText: '11. 전용공업지역 : 300퍼센트 이하',
  },
  {
    zone: '일반공업지역',
    no: 12,
    bc: '70',
    bcText: '12. 일반공업지역 : 70퍼센트 이하',
    far: '350',
    farText: '12. 일반공업지역 : 350퍼센트 이하',
  },
  {
    zone: '준공업지역',
    no: 13,
    bc: '70',
    bcText: '13. 준공업지역 : 70퍼센트 이하',
    far: '400',
    farText: '13. 준공업지역 : 400퍼센트 이하',
  },
  {
    zone: '보전녹지지역',
    no: 14,
    bc: '20',
    bcText:
      '14. 보전녹지지역 : 20퍼센트 이하(다만, 성장관리계획구역에서는 성장관리계획으로 정하는 바에 따라 해당 용도지역 건폐율은 30퍼센트 이하로 한다)',
    bcCondition: '성장관리계획구역에서는 30퍼센트 이하',
    far: '80',
    farText: '14. 보전녹지지역 : 80퍼센트 이하',
  },
  {
    zone: '생산녹지지역',
    no: 15,
    bc: '20',
    bcText:
      '15. 생산녹지지역 : 20퍼센트 이하(다만, 성장관리계획구역에서는 성장관리계획으로 정하는 바에 따라 해당 용도지역 건폐율은 30퍼센트 이하로 한다)',
    bcCondition: '성장관리계획구역에서는 30퍼센트 이하',
    far: '100',
    farText: '15. 생산녹지지역 : 100퍼센트 이하',
  },
  {
    zone: '자연녹지지역',
    no: 16,
    bc: '20',
    bcText:
      '16. 자연녹지지역 : 20퍼센트 이하(다만, 성장관리계획구역에서는 성장관리계획으로 정하는 바에 따라 해당 용도지역 건폐율은 30퍼센트 이하로 한다)',
    bcCondition: '성장관리계획구역에서는 30퍼센트 이하',
    far: '100',
    farText: '16. 자연녹지지역 : 100퍼센트 이하',
  },
  {
    zone: '보전관리지역',
    no: 17,
    bc: '20',
    bcText: '17. 보전관리지역 : 20퍼센트 이하',
    far: '80',
    farText: '17. 보전관리지역 : 80퍼센트 이하',
  },
  {
    zone: '생산관리지역',
    no: 18,
    bc: '20',
    bcText:
      '18. 생산관리지역 : 20퍼센트 이하(다만, 성장관리계획구역에서는 성장관리계획으로 정하는 바에 따라 해당 용도지역 건폐율은 30퍼센트 이하로 한다)',
    bcCondition: '성장관리계획구역에서는 30퍼센트 이하',
    far: '80',
    farText: '18. 생산관리지역 : 80퍼센트 이하',
  },
  {
    zone: '계획관리지역',
    no: 19,
    bc: '40',
    bcText:
      '19. 계획관리지역 : 40퍼센트 이하(다만, 성장관리계획구역에서는 성장관리계획으로 정하는 바에 따라 해당 용도지역 건폐율은 50퍼센트 이하로 한다)',
    bcCondition: '성장관리계획구역에서는 50퍼센트 이하',
    far: '100',
    farText:
      '19. 계획관리지역 : 100퍼센트 이하(다만, 성장관리계획구역에서는 성장관리계획으로 정하는 바에 따라 해당 용도지역 용적률은 125퍼센트 이하로 한다)',
    farCondition: '성장관리계획구역에서는 125퍼센트 이하',
  },
  {
    zone: '농림지역',
    no: 20,
    bc: '20',
    bcText:
      '20. 농림지역 : 20퍼센트 이하(다만, 성장관리계획구역에서는 성장관리계획으로 정하는 바에 따라 해당 용도지역 건폐율은 30퍼센트 이하로 한다)',
    bcCondition: '성장관리계획구역에서는 30퍼센트 이하',
    far: '80',
    farText: '20. 농림지역 : 80퍼센트 이하',
  },
  {
    zone: '자연환경보전지역',
    no: 21,
    bc: '20',
    bcText: '21. 자연환경보전지역 : 20퍼센트 이하',
    far: '80',
    farText: '21. 자연환경보전지역 : 80퍼센트 이하',
  },
]

export const REGULATION_LIMIT_RULE_SEEDS: RegulationLimitRuleSeed[] = [
  ...DECREE_ITEMS.flatMap((item) => [
    {
      metric: 'BUILDING_COVERAGE' as const,
      zoningDistrict: item.zone,
      authorityLevel: 'DECREE' as const,
      maxPercent: item.bc,
      minPercent: null,
      sourceArticle: `제84조제1항제${item.no}호`,
      sourceUrl: decreeUrl(84),
      sourceText: item.bcText,
    },
    {
      metric: 'FLOOR_AREA_RATIO' as const,
      zoningDistrict: item.zone,
      authorityLevel: 'DECREE' as const,
      maxPercent: item.farMax,
      minPercent: item.farMin,
      sourceArticle: `제85조제1항제${item.no}호`,
      sourceUrl: decreeUrl(85),
      sourceText: item.farText,
    },
  ]).map((rule) => ({
    ...rule,
    jurisdictionCode: NATIONAL_JURISDICTION,
    conditionFlag: null,
    conditionNote: null,
    sourceTitle: DECREE_TITLE,
    officialId: null,
    promulgationNo: null,
    effectiveFrom: DECREE_EFFECTIVE_FROM,
  })),
  ...KIMCHEON_ITEMS.flatMap((item) => [
    {
      metric: 'BUILDING_COVERAGE' as const,
      zoningDistrict: item.zone,
      maxPercent: item.bc,
      conditionFlag: item.bcCondition
        ? ('GROWTH_MANAGEMENT_PLAN_AREA' as const)
        : null,
      conditionNote: item.bcCondition ?? null,
      sourceArticle: `제59조제${item.no}호`,
      sourceText: item.bcText,
    },
    {
      metric: 'FLOOR_AREA_RATIO' as const,
      zoningDistrict: item.zone,
      maxPercent: item.far,
      conditionFlag: item.farCondition
        ? ('GROWTH_MANAGEMENT_PLAN_AREA' as const)
        : null,
      conditionNote: item.farCondition ?? null,
      sourceArticle: `제64조제1항제${item.no}호`,
      sourceText: item.farText,
    },
  ]).map((rule) => ({
    ...rule,
    authorityLevel: 'ORDINANCE' as const,
    jurisdictionCode: KIMCHEON.jurisdictionCode,
    minPercent: null,
    sourceTitle: KIMCHEON.title,
    sourceUrl: KIMCHEON.url,
    officialId: KIMCHEON.officialId,
    promulgationNo: KIMCHEON.promulgationNo,
    effectiveFrom: KIMCHEON.effectiveFrom,
  })),
]
