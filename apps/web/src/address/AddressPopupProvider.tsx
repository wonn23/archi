import {useCallback, useRef, useState} from 'react'
import type {Address} from '@archi/types'
import {AddressPopup} from './AddressPopup'
import {AddressPopupContext, type OpenAddressPopup} from './useAddressPopup'

type ContextProviderProps = {
  children: React.ReactNode
}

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
