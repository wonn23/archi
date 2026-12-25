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
    <span className='secondary' aria-hidden='true'>
      {icon}
    </span>
    <div className='address-text min-w-0 flex-1 whitespace-normal'>
      <div className='strong body-copy'>{addressText(address)}</div>
      {address.roadAddress && (
        <div className='caption secondary'>{address.jibunAddress}</div>
      )}
    </div>
    {extra}
  </div>
)

export default AddressOption
