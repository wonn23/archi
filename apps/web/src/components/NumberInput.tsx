import {InputNumber, type InputNumberProps} from 'antd'
import type {FunctionComponent} from 'react'

/** 정수 부분만 세 자리마다 콤마로 끊는다. 콤마를 떼고 읽는 일은 InputNumber가 한다. */
const formatThousands = (value?: number | string): string => {
  const [integer = '', ...decimals] = String(value ?? '').split('.')
  return [integer.replace(/\B(?=(\d{3})+$)/g, ','), ...decimals].join('.')
}

const NumberInput: FunctionComponent<InputNumberProps<number>> = (props) => (
  <InputNumber
    className='focus-field number-field w-full'
    classNames={{actions: 'number-actions', suffix: 'number-unit'}}
    min={0}
    size='large'
    formatter={formatThousands}
    {...props}
  />
)

export default NumberInput
