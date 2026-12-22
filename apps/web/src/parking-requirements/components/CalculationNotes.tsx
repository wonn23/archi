import {Typography} from 'antd'
import type {FunctionComponent} from 'react'

/**
 * 산정식을 읽는 데 필요한 끝수·시설면적 규정.
 * 끝수를 모두 1대로 보는 조례는 api가 산정식 뒤에 그 사실을 적는다.
 */
const CalculationNotes: FunctionComponent = () => (
  <Typography.Text type='secondary' className='text-xs'>
    끝수: 소수점 이하 0.5 이상은 1대, 미만은 버림. 총 1대 미만은 0대(주차장법
    시행령 별표 1 비고 제6호). 조례가 달리 정하면 산정식에 적습니다.
    <br />
    시설면적: 공용면적을 포함한 바닥면적 합계 − 주차장 면적(같은 비고 제2호).
    여기서는 연면적 − 주차장 면적으로 계산합니다.
  </Typography.Text>
)

export default CalculationNotes
