/** 건폐율·용적률 규칙을 두는 용도지역(국토계획법 제36조, 영 제30조). 브이월드·토지이음 표기 그대로다. */
export const ZONING_DISTRICTS = [
  '제1종전용주거지역',
  '제2종전용주거지역',
  '제1종일반주거지역',
  '제2종일반주거지역',
  '제3종일반주거지역',
  '준주거지역',
  '중심상업지역',
  '일반상업지역',
  '근린상업지역',
  '유통상업지역',
  '전용공업지역',
  '일반공업지역',
  '준공업지역',
  '보전녹지지역',
  '생산녹지지역',
  '자연녹지지역',
  '보전관리지역',
  '생산관리지역',
  '계획관리지역',
  '농림지역',
  '자연환경보전지역',
] as const

export type ZoningDistrict = (typeof ZONING_DISTRICTS)[number]

const NAMES = new Set<string>(ZONING_DISTRICTS)

/** 공백·가운뎃점만 지우고 비교한다. 세분되지 않은 표기(예: 일반주거지역)나 모르는 표기는 null이다. */
export const toZoningDistrict = (name: string): ZoningDistrict | null => {
  const normalized = name.replace(/[\s·ㆍ・]/g, '')
  return NAMES.has(normalized) ? (normalized as ZoningDistrict) : null
}
