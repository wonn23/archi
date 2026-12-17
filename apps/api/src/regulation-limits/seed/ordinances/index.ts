/** 규칙으로 쌓은 지자체 조례. 조례 하나를 추가할 때마다 여기에 한 줄을 더하고 커밋한다. */
import type {OrdinanceDefinition} from '@/regulation-limits/seed/ordinance'
import 경상북도김천시 from './경상북도-김천시'
import 서울특별시 from './서울특별시'

export const ORDINANCES: OrdinanceDefinition[] = [경상북도김천시, 서울특별시]
