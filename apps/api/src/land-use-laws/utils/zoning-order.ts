/** 토지이용규제 법령정보의 정렬 기준. 토지e음(토지이용계획확인서)에 보이는 순서를 따른다. */
import type {LandUseLaw, LandUseRegulation} from '@archi/types'
import {sortBy} from 'lodash'

// 「국토의 계획 및 이용에 관한 법률」에 지역·지구·구역이 정리된 순서.
const ZONING_ORDER = [
  // 용도지역: 법 제36조, 시행령 제30조
  '도시지역',
  '주거지역',
  '전용주거지역',
  '제1종전용주거지역',
  '제2종전용주거지역',
  '일반주거지역',
  '제1종일반주거지역',
  '제2종일반주거지역',
  '제3종일반주거지역',
  '준주거지역',
  '상업지역',
  '중심상업지역',
  '일반상업지역',
  '근린상업지역',
  '유통상업지역',
  '공업지역',
  '전용공업지역',
  '일반공업지역',
  '준공업지역',
  '녹지지역',
  '보전녹지지역',
  '생산녹지지역',
  '자연녹지지역',
  '관리지역',
  '보전관리지역',
  '생산관리지역',
  '계획관리지역',
  '농림지역',
  '자연환경보전지역',
  // 용도지구: 법 제37조, 시행령 제31조
  '경관지구',
  '자연경관지구',
  '시가지경관지구',
  '특화경관지구',
  '고도지구',
  '방화지구',
  '방재지구',
  '시가지방재지구',
  '자연방재지구',
  '보호지구',
  '역사문화환경보호지구',
  '중요시설물보호지구',
  '생태계보호지구',
  '취락지구',
  '자연취락지구',
  '보호취락지구',
  '집단취락지구',
  '개발진흥지구',
  '주거개발진흥지구',
  '산업유통개발진흥지구',
  '관광휴양개발진흥지구',
  '복합개발진흥지구',
  '특정개발진흥지구',
  '특정용도제한지구',
  '복합용도지구',
  // 용도구역: 법 제38조~제40조의5
  '개발제한구역',
  '도시자연공원구역',
  '시가화조정구역',
  '수산자원보호구역',
  '도시혁신구역',
  '복합용도구역',
  '도시군계획시설입체복합구역',
  // 지구단위계획구역(법 제49조~), 개발밀도관리구역·기반시설부담구역(법 제66조·제67조)
  '지구단위계획구역',
  '개발밀도관리구역',
  '기반시설부담구역',
]

const RANKS = new Map(ZONING_ORDER.map((name, index) => [name, index]))

// 법령 코드 앞 14자리가 법령 식별자다. 국토계획법(9294)과 그 시행령(9419).
const ZONING_LAW_IDS = ['00000000009294', '00000000009419']

// 시행령·시행규칙의 식별자 → 모법 식별자. 응답에 법령명이 없어 직접 적는다.
// 한 지역지구에 법률이 둘 이상 걸려 법령 코드순으로는 섞이는 것만 둔다.
const PARENT_LAW_IDS: Record<string, string> = {
  '00000000004002': '00000000000266', // 수도권정비계획법 시행령
  '00000000002351': '00000000001463', // 산업집적활성화 및 공장설립에 관한 법률 시행령
  '00000000006335': '00000000001463', // 같은 법 시행규칙
}

/** 법령 코드가 속한 법률의 식별자. 대응표에 없으면 그 법령 자신의 식별자다. */
const lawFamily = (lawFullCd: string): string => {
  const lawId = lawFullCd.slice(0, 14)
  return PARENT_LAW_IDS[lawId] ?? lawId
}

// 확인서에서 따로 맨 뒤에 적는 항목(토지이용규제 기본법 시행령 제9조 제4항).
const TRANSACTION_PERMIT = /^토지거래/

// 근거 법령명이 없는 지역지구를 다른 법률의 뒤로 보내는 값.
const NO_LAW_NAME = '\uffff'

/** 가운뎃점·공백과 뒤에 붙은 괄호 설명은 무시하고 비교한다. 목록에 없으면 목록 길이를 돌려준다. */
const zoningRank = (uname: string): number => {
  const name = uname.replace(/\(.*$/, '').replace(/[\s·ㆍ・]/g, '')
  return RANKS.get(name) ?? ZONING_ORDER.length
}

/**
 * 지역지구를 ① 국토계획법 지역·지구 ② 다른 법률(법률명 가나다순) ③ 토지거래허가구역 순으로 놓는다.
 * 같은 지역지구 안에서는 법률별로 묶고(PARENT_LAW_IDS), 그 안에서 법령 코드순(법 → 시행령 → 별표 → 시행규칙, 조문 번호순)이다. 조례는 맨 뒤에 온다.
 * 법령정보 응답에는 근거 법령명이 없어 행위제한정보(regulations)에서 가져온다.
 */
export const sortLandUseLaws = (
  laws: LandUseLaw[],
  regulations: LandUseRegulation[],
): LandUseLaw[] => {
  const refs = new Map(regulations.map((item) => [item.ucode, item]))

  const group = ({ucode, uname}: LandUseLaw): number => {
    if (TRANSACTION_PERMIT.test(uname)) return 2
    const refCd = refs.get(ucode)?.ucodeRefLawCd ?? ''
    // 도로·학교 같은 도시·군계획시설은 목록에 없어도 근거가 국토계획법이면 ①에 둔다.
    const isZoning =
      zoningRank(uname) < ZONING_ORDER.length || ZONING_LAW_IDS.some((id) => refCd.startsWith(id))
    return isZoning ? 0 : 1
  }

  return sortBy(laws, [
    group,
    (law) => zoningRank(law.uname),
    (law) => (group(law) === 1 ? (refs.get(law.ucode)?.ucodeRefLawNm ?? NO_LAW_NAME) : ''),
    'ucode',
    (law) => lawFamily(law.lawFullCd),
    'lawFullCd',
    // 법령명(0)과 조 제목(1)은 법령 코드가 같다.
    'lawLevel',
  ])
}
