import type {Address} from '@archi/types'
import type {FunctionComponent, ReactNode} from 'react'
import {addressText} from '@/address/address'

interface AddressOptionProps {
  icon: ReactNode
  address: Address
  extra?: ReactNode
}

/** 드롭다운의 주소 한 줄 */
const AddressOption: FunctionComponent<AddressOptionProps> = ({
  icon,
  address,
  extra,
}) => (
  <div className='flex items-center gap-3 py-1'>
    <span className='text-gray-400'>{icon}</span>
    <div className='min-w-0 flex-1 whitespace-normal'>
      <div className='font-medium text-gray-900'>{addressText(address)}</div>
      {address.roadAddress && (
        <div className='text-xs text-gray-500'>{address.jibunAddress}</div>
      )}
    </div>
    {extra}
  </div>
)

export default AddressOption
