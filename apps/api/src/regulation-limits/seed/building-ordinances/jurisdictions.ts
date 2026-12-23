/** 건축조례를 모을 관할. 도시계획 조례 시드의 관할에, 건축조례만 따로 두는 광역시의 군을 더한다. */
import {uniq} from 'lodash'
import {ORDINANCES} from '@/regulation-limits/seed/ordinances'

/** 광역시의 군. 도시계획 조례는 광역시 것을 쓰지만 건축조례는 군이 따로 정한다 */
const METROPOLITAN_COUNTIES = [
  '대구광역시 군위군',
  '대구광역시 달성군',
  '부산광역시 기장군',
  '울산광역시 울주군',
  '인천광역시 강화군',
  '인천광역시 옹진군',
]

/** 관할 이름이 바뀌었지만 법제처에 옛 이름의 조례가 현행으로 남아 있는 곳(2026-12-23 확인) */
export const FORMER_ORDINANCE_ORGANIZATIONS: Record<
  string,
  {organization: string; name: string}
> = {
  전남광주통합특별시: {organization: '(구)광주광역시', name: '광주광역시'},
}

export const BUILDING_ORDINANCE_JURISDICTIONS = uniq([
  ...ORDINANCES.map(({jurisdiction}) => jurisdiction),
  ...METROPOLITAN_COUNTIES,
])
