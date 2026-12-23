import {Typography} from 'antd'
import type {FunctionComponent} from 'react'
import {CALCULATION_NOTES} from '@/parking-requirements/parkingFormat'

/** 산정식 아래에 끝수·시설면적 규정을 작게 적는다. */
const CalculationNotes: FunctionComponent = () => (
  <Typography.Text type='secondary' className='text-xs'>
    {CALCULATION_NOTES.map((note) => (
      <div key={note}>{note}</div>
    ))}
  </Typography.Text>
)

export default CalculationNotes
