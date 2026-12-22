/**
 * 부설주차장 설치기준을 정한 조문·별표가 없어 규칙으로 옮기지 못한 주차장 조례.
 * 이 지자체는 관할 조례 규칙이 없는 곳과 같이 시행령 기준을 참고값(확인필요)으로 보여 준다.
 */
import type {UncollectedParkingOrdinance} from '@archi/types'

export const ORDINANCES_WITHOUT_STANDARD: UncollectedParkingOrdinance[] = [
  {
    jurisdiction: '경상북도 문경시',
    title: '문경시 주차장 조례',
    sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1652921',
    reason:
      '조례(2021-12-22 시행)에 부설주차장 설치기준을 정한 조문과 별표가 없습니다.',
  },
  {
    jurisdiction: '충청남도 부여군',
    title: '부여군 주차장 조례',
    sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2165227',
    reason:
      '조례(2026-08-25 시행) 제14조가 축사 등의 면제와 공장의 2분의 1 완화만 정하고 용도별 설치기준은 정하지 않았습니다.',
  },
]
