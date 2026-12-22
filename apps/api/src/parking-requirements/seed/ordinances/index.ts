/** 수집한 주차장 조례. 지자체를 더할 때는 파일 하나를 만들고 여기에 넣는다. 산출 코드는 고치지 않는다. */
import type {ParkingStandardDefinition} from '@/parking-requirements/seed/definition'
import 강원특별자치도_춘천시 from './강원특별자치도-춘천시'
import 경기도_수원시 from './경기도-수원시'
import 경상북도_김천시 from './경상북도-김천시'
import 부산광역시 from './부산광역시'
import 서울특별시 from './서울특별시'
import 제주특별자치도 from './제주특별자치도'

export const PARKING_ORDINANCES: ParkingStandardDefinition[] = [
  강원특별자치도_춘천시,
  경기도_수원시,
  경상북도_김천시,
  부산광역시,
  서울특별시,
  제주특별자치도,
]
