import {Alert, Button} from 'antd'
import type {FunctionComponent} from 'react'

interface AddressSearchErrorProps {
  message: string
  onRetry: () => void
}

/** 주소 검색 장애 안내와 재시도 버튼 */
const AddressSearchError: FunctionComponent<AddressSearchErrorProps> = ({
  message,
  onRetry,
}) => (
  <Alert
    type='error'
    showIcon
    title={message}
    action={
      <Button size='small' onClick={onRetry}>
        다시 시도
      </Button>
    }
  />
)

export default AddressSearchError
