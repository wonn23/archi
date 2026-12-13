import {createContext, useContext} from 'react'
import type {Address} from '@archi/types'

export type OpenAddressPopup = () => Promise<Address | null>

export const AddressPopupContext = createContext<OpenAddressPopup | null>(null)

export function useAddressPopup(): OpenAddressPopup {
  const open = useContext(AddressPopupContext)
  if (!open) throw new Error('AddressPopupProvider 안에서 사용해야 합니다.')
  return open
}
