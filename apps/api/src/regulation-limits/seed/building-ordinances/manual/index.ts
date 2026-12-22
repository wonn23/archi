/** 사람이 원문과 대조해 직접 적은 관할. 관할 하나를 더할 때마다 한 줄씩 늘어난다. */
import type {BuildingOrdinanceClauseSeed} from '@/regulation-limits/seed/building-ordinances/clause'
import 강원특별자치도원주시 from './강원특별자치도-원주시'
import 강원특별자치도정선군 from './강원특별자치도-정선군'
import 울산광역시 from './울산광역시'
import 충청북도충주시 from './충청북도-충주시'

export const MANUAL_CLAUSES: BuildingOrdinanceClauseSeed[] = [
  ...강원특별자치도원주시,
  ...강원특별자치도정선군,
  ...울산광역시,
  ...충청북도충주시,
]
