import {Slider} from 'antd'
import type {ReactNode} from 'react'
import CommitNumberInput from './CommitNumberInput'

interface DialControlProps {
  id: string
  label: string
  value: number
  unit: string
  /** 다이얼 눈금의 처음과 끝 */
  range: readonly [number, number]
  step: number
  precision?: number
  /** 끝값과 그 근거 */
  note: ReactNode
  /** 움직이는 동안 */
  onChange: (value: number) => void
  /** 다이얼을 놓거나 숫자를 다 입력했을 때 */
  onComplete: (value: number) => void
}

/** 눈금은 그대로 두고, 연동된 끝값에서는 손잡이가 멈춘다. */
const DialControl = ({
  id,
  label,
  value,
  unit,
  range: [min, max],
  step,
  precision,
  note,
  onChange,
  onComplete,
}: DialControlProps) => (
  <div className='separated py-2'>
    <div className='grid grid-cols-[minmax(0,1fr)_132px] items-center gap-3'>
      <label htmlFor={id} className='strong body-copy break-keep'>
        {label}
      </label>
      <CommitNumberInput
        id={id}
        value={value}
        unit={unit}
        min={min}
        step={step}
        precision={precision}
        describedBy={`${id}-note`}
        onCommit={(next) => {
          if (next !== null) onComplete(next)
        }}
      />
    </div>
    <Slider
      className='mx-2 my-1'
      min={min}
      max={max}
      step={step}
      value={value}
      tooltip={{open: false}}
      ariaLabelForHandle={`${label} 다이얼`}
      ariaDescribedByForHandle={`${id}-note`}
      ariaValueTextFormatterForHandle={(current) =>
        `${current.toLocaleString('ko-KR')}${unit}`
      }
      onChange={onChange}
      onChangeComplete={onComplete}
    />
    <div id={`${id}-note`} className='caption secondary break-keep'>
      {note}
    </div>
  </div>
)

export default DialControl
