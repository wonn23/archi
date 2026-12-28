import {uniq} from 'lodash'

// 지역코드는 PNU의 공통 앞자리다(전국은 빈 문자열, 시도 2자리, 구가 있는 시 4자리, 시군구 5자리)
const REGION_CODE_LENGTHS = [0, 2, 4, 5]

/** 필지를 관할할 수 있는 지역코드. 전국부터 좁은 순서다. */
export const regionCodesOf = (pnu: string): string[] =>
  uniq(REGION_CODE_LENGTHS.map((length) => pnu.slice(0, length)))
