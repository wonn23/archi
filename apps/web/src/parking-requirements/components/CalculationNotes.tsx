import {Typography} from 'antd'
import type {FunctionComponent} from 'react'

/**
 * 산정식을 읽는 데 필요한 끝수·시설면적 규정.
 * 등록한 조례도 모두 별표 비고에 같은 끝수 규정을 둔다(2026-12-23 원문 확인). 다르게 정한 조례를 더하면 이 문구와 api 계산을 함께 고친다.
 */
const CalculationNotes: FunctionComponent = () => (
  <Typography.Text type='secondary' className='text-xs'>
    끝수: 소수점 이하 0.5 이상은 1대, 미만은 버림. 총 1대 미만은 0대(주차장법
    시행령 별표 1 비고 제6호)
    <br />
    시설면적: 공용면적을 포함한 바닥면적 합계 − 주차장 면적(같은 비고 제2호).
    여기서는 연면적 − 주차장 면적으로 계산합니다.
  </Typography.Text>
)

export default CalculationNotes
