/** 수집한 건축조례의 대지 안의 공지 기준. 지자체를 더할 때는 파일 하나를 만들고 여기에 넣는다. 판정 코드는 고치지 않는다. */
import type {SetbackRuleSeed} from '@/setback/seed/definition'
import 강원특별자치도_강릉시 from './강원특별자치도-강릉시'
import 강원특별자치도_고성군 from './강원특별자치도-고성군'
import 강원특별자치도_동해시 from './강원특별자치도-동해시'
import 강원특별자치도_삼척시 from './강원특별자치도-삼척시'
import 강원특별자치도_속초시 from './강원특별자치도-속초시'
import 강원특별자치도_양구군 from './강원특별자치도-양구군'
import 경기도_수원시 from './경기도-수원시'
import 경상북도_김천시 from './경상북도-김천시'
import 부산광역시 from './부산광역시'
import 서울특별시 from './서울특별시'
import 세종특별자치시 from './세종특별자치시'
import 전북특별자치도_전주시 from './전북특별자치도-전주시'

export const SETBACK_ORDINANCES: SetbackRuleSeed[] = [
  ...강원특별자치도_강릉시,
  ...강원특별자치도_고성군,
  ...강원특별자치도_동해시,
  ...강원특별자치도_삼척시,
  ...강원특별자치도_속초시,
  ...강원특별자치도_양구군,
  ...경기도_수원시,
  ...경상북도_김천시,
  ...부산광역시,
  ...서울특별시,
  ...세종특별자치시,
  ...전북특별자치도_전주시,
]
