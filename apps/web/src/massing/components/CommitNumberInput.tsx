import {useState} from 'react'
import NumberInput from '@/components/NumberInput'

interface CommitNumberInputProps {
  id: string
  value: number | null
  unit: string
  /** 비울 수 있는 입력인지. 아니면 지웠을 때 이전 값으로 돌아간다 */
  optional?: boolean
  step?: number
  precision?: number
  min?: number
  placeholder?: string
  describedBy?: string
  onCommit: (value: number | null) => void
}

/**
 * 입력을 마쳤을 때(포커스 이동, Enter, 증감) 한 번만 값을 넘기는 숫자 입력칸.
 * 글자마다 넘기면 연동된 다이얼이 끝값에서 잘려 입력 중인 숫자가 바뀐다.
 */
const CommitNumberInput = ({
  id,
  value,
  unit,
  optional = false,
  step = 1,
  precision,
  min = 0,
  placeholder,
  describedBy,
  onCommit,
}: CommitNumberInputProps) => {
  const [draft, setDraft] = useState<number | null | undefined>()
  const commit = () => {
    if (draft === undefined) return
    setDraft(undefined)
    if (draft !== null || optional) onCommit(draft)
  }
  return (
    <NumberInput
      id={id}
      size='middle'
      value={draft === undefined ? value : draft}
      min={min}
      step={step}
      precision={precision}
      placeholder={placeholder}
      inputMode='decimal'
      suffix={<span className='secondary'>{unit}</span>}
      aria-describedby={describedBy}
      onChange={setDraft}
      onStep={(next) => {
        setDraft(undefined)
        onCommit(next)
      }}
      onBlur={commit}
      onPressEnter={commit}
    />
  )
}

export default CommitNumberInput
