import {useState} from 'react'
import {useAddressPopup} from './address/AddressPopupProvider'
import type {Address} from './address/Address.interface'

export default function App() {
  const openAddressPopup = useAddressPopup()
  const [address, setAddress] = useState<Address | null>(null)

  async function handleClick() {
    const selected = await openAddressPopup()
    if (selected) setAddress(selected)
  }

  return (
    <main
      style={{
        maxWidth: 560,
        margin: '48px auto',
        padding: 16,
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <button type='button' onClick={handleClick}>
        주소 검색
      </button>
      {address && (
        <dl>
          <dt>도로명주소</dt>
          <dd>{address.roadAddress || '없음'}</dd>
          <dt>지번주소 (대표 지번 기준)</dt>
          <dd>{address.jibunAddress || '없음'}</dd>
          <dt>PNU</dt>
          <dd>{address.pnu ?? '확인할 수 없음'}</dd>
        </dl>
      )}
    </main>
  )
}
