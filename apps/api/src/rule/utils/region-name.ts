import {NATIONAL_JURISDICTION} from '@/rule/regulation-limits/utils/rules'

/** 법정동코드 앞 두 자리의 시도 이름 */
const SIDO_NAMES: Record<string, string> = {
  '11': '서울특별시',
  '12': '전남광주통합특별시',
  '26': '부산광역시',
  '27': '대구광역시',
  '28': '인천광역시',
  '30': '대전광역시',
  '31': '울산광역시',
  '36': '세종특별자치시',
  '41': '경기도',
  '43': '충청북도',
  '44': '충청남도',
  '47': '경상북도',
  '48': '경상남도',
  '50': '제주특별자치도',
  '51': '강원특별자치도',
  '52': '전북특별자치도',
}

// '대구광역시 달성군 건축 조례'처럼 조례명 앞에 적힌 시도 이름
const SIDO_PREFIX = /^\S+?(?:특별시|광역시|특별자치시|도)\s+/

/** 주소 없이 규칙 목록에 보일 지자체 이름. 시군 이름은 조례명 앞부분('창녕군계획 조례')에서 읽는다. */
export const regionName = (
  regionCode: string,
  ordinanceTitle: string,
): string => {
  if (regionCode === '') return NATIONAL_JURISDICTION
  const sido = SIDO_NAMES[regionCode.slice(0, 2)] ?? ''
  if (regionCode.length === 2) return sido
  const title = ordinanceTitle.replace(SIDO_PREFIX, '')
  const city = /^\S+?[시군]/.exec(title)?.[0] ?? title
  return `${sido} ${city}`.trim()
}
