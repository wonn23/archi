import {useState} from 'react'
import type {Address} from '@archi/types'
import AddressSearch from '@/address/components/AddressSearch'
import {App as AntdApp} from 'antd'
import {openAddressPopup} from '@/address/addressPopup'

export default function App() {
  const [address, setAddress] = useState<Address | null>(null)
  const {message} = AntdApp.useApp()

  async function handleSearch() {
    try {
      const selected = await openAddressPopup()
      if (selected) setAddress(selected)
    } catch (error) {
      message.error((error as Error).message)
    }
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
      <AddressSearch onClick={handleSearch} />
      {address && (
        <dl>
          <dt>도로명주소</dt>
          <dd>{address.roadAddress || '없음'}</dd>
          <dt>지번주소 (대표 지번 기준)</dt>
          <dd>{address.jibunAddress || '없음'}</dd>
          <dt>PNU</dt>
          <dd>{address.pnu ?? '확인할 수 없음'}</dd>
          <dt>지적 면적</dt>
          <dt>용도 지역</dt>
          <dt>접도</dt>
          <dt>지구단위계획</dt>
        </dl>
      )}
    </main>
  )
}
