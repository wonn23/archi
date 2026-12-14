import type {Address} from '@archi/types'
import {Descriptions} from 'antd'
import type {FunctionComponent} from 'react'
import {orDash} from '@/land/landFormat'

interface AddressPanelProps {
  address: Address
}

/** 주소 검색 팝업에서 고른 주소와 계산한 PNU. */
const AddressPanel: FunctionComponent<AddressPanelProps> = ({address}) => (
  <Descriptions
    bordered
    size='small'
    column={1}
    items={[
      {key: 'road', label: '도로명주소', children: orDash(address.roadAddress)},
      {key: 'jibun', label: '지번주소(대표 지번)', children: orDash(address.jibunAddress)},
      {key: 'zip', label: '우편번호', children: orDash(address.zipCode)},
      {key: 'building', label: '건물명', children: orDash(address.buildingName)},
      {key: 'pnu', label: 'PNU', children: address.pnu ?? '확인할 수 없음'},
    ]}
  />
)

export default AddressPanel
