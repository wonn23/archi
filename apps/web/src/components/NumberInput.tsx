import {InputNumber, type InputNumberProps} from 'antd'
import type {FunctionComponent} from 'react'

const NumberInput: FunctionComponent<InputNumberProps<number>> = (props) => (
  <InputNumber style={{width: '100%'}} min={0} size='large' {...props} />
)

export default NumberInput
