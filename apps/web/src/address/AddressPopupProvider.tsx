import {createContext, useCallback, useContext, useRef, useState} from 'react'
import type {Address} from '@archi/types'
import {AddressPopup} from './AddressPopup'

type ContextProviderProps = {
  children: React.ReactNode
}

type OpenAddressPopup = () => Promise<Address | null>

const AddressPopupContext = createContext<OpenAddressPopup | null>(null)

export function AddressPopupProvider({children}: ContextProviderProps) {
  const [isOpen, setIsOpen] = useState(false)
  const resolveRef = useRef<((address: Address | null) => void) | null>(null)

  const finish = (address: Address | null) => {
    resolveRef.current?.(address)
    resolveRef.current = null
    setIsOpen(false)
  }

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

export function useAddressPopup(): OpenAddressPopup {
  const open = useContext(AddressPopupContext)
  if (!open) throw new Error('AddressPopupProvider 안에서 사용해야 합니다.')
  return open
}
