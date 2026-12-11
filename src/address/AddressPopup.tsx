import {Alert, Modal} from 'antd'
import {KakaoPostcodeEmbed} from 'react-daum-postcode'
import type {Address} from './Address.interface'
import {toAddress} from './postcode'

interface Props {
  onFinish: (address: Address | null) => void
}

export function AddressPopup({onFinish}: Props) {
  return (
    <Modal
      open
      title='주소 검색'
      footer={null}
      mask={{closable: false}}
      onCancel={() => onFinish(null)}
    >
      <KakaoPostcodeEmbed
        autoClose={false}
        focusInput
        style={{width: '100%', height: 'min(480px, calc(100dvh - 240px))'}}
        errorMessage={
          <Alert
            type='error'
            showIcon
            title='주소 검색창을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'
          />
        }
        onComplete={(data) => onFinish(toAddress(data))}
      />
    </Modal>
  )
}
