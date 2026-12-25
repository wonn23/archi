import {Button} from 'antd'
import type {FunctionComponent} from 'react'
import ArchiAlert from '@/components/ArchiAlert'

interface AddressSearchErrorProps {
  message: string
  onRetry: () => void
}

/** 주소 검색 장애 안내와 재시도 버튼 */
const AddressSearchError: FunctionComponent<AddressSearchErrorProps> = ({
  message,
  onRetry,
}) => (
  <ArchiAlert
    type='error'
    title='주소 검색 실패'
    description={message}
    action={
      <Button className='max-[841px]:min-h-11' onClick={onRetry}>
        다시 시도
      </Button>
    }
  />
)

export default AddressSearchError
