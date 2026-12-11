import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App as AntdApp, ConfigProvider } from 'antd'
import koKR from 'antd/locale/ko_KR'
import 'antd/dist/reset.css'
import { AddressPopupProvider } from './address/AddressPopupProvider'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider locale={koKR}>
      <AntdApp>
        <AddressPopupProvider>
          <App />
        </AddressPopupProvider>
      </AntdApp>
    </ConfigProvider>
  </StrictMode>,
)
