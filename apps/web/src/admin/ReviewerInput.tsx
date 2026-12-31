import {Input} from 'antd'
import {useReviewerStore} from './reviewer.store'

/** 규칙 검수과 개정 처리에 함께 쓰는 '확인한 사람' 입력 */
const ReviewerInput = ({id, disabled}: {id: string; disabled?: boolean}) => {
  const {name, setName} = useReviewerStore()
  return (
    <div className='flex min-w-0 flex-col gap-1.5'>
      <label className='secondary strong' htmlFor={id}>
        확인한 사람
      </label>
      <Input
        id={id}
        value={name}
        disabled={disabled}
        allowClear
        maxLength={30}
        placeholder='이름'
        autoComplete='name'
        onChange={({target}) => setName(target.value)}
        className='min-h-11 min-[841px]:min-h-10'
      />
    </div>
  )
}

export default ReviewerInput
