import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {AddressPopup} from './AddressPopup'
import type {Address} from './Address.interface'

type OpenAddressPopup = () => Promise<Address | null>

const AddressPopupContext = createContext<OpenAddressPopup | null>(null)

export function AddressPopupProvider({children}: {children: ReactNode}) {
  const [isOpen, setIsOpen] = useState(false)
  const resolveRef = useRef<((address: Address | null) => void) | null>(null)

  const finish = useCallback((address: Address | null) => {
    resolveRef.current?.(address)
    resolveRef.current = null
    setIsOpen(false)
  }, [])

  const open = useCallback<OpenAddressPopup>(() => {
    resolveRef.current?.(null)
    setIsOpen(true)
    return new Promise((resolve) => {
      resolveRef.current = resolve
    })
  }, [])

  return (
    <AddressPopupContext.Provider value={open}>
      {children}
      {isOpen && <AddressPopup onFinish={finish} />}
    </AddressPopupContext.Provider>
  )
}

/** 팝업을 여는 함수를 준다. 선택하면 주소, 그냥 닫으면 null로 끝난다. */
export function useAddressPopup(): OpenAddressPopup {
  const open = useContext(AddressPopupContext)
  if (!open) throw new Error('AddressPopupProvider 안에서 사용해야 합니다.')
  return open
}
