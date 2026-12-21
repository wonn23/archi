/** 사람이 원문과 대조해 직접 적은 관할. 관할 하나를 더할 때마다 한 줄씩 늘어난다. */
import type {BuildingOrdinanceClauseSeed} from '@/regulation-limits/seed/building-ordinances/clause'
import 울산광역시 from './울산광역시'

export const MANUAL_CLAUSES: BuildingOrdinanceClauseSeed[] = [
  ...울산광역시,
]
