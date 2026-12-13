import {createContext, useContext} from 'react'

export const ModalContext = createContext<any>(null)

const useModal = () => {
  const context = useContext(ModalContext)
  if (context === null) {
    throw new Error('useModal은 ModalProvider 안에서만 사용할 수 있습니다.')
  }
  return context
}
export default useModal
