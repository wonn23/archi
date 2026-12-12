import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {App as AntdApp, ConfigProvider} from 'antd'
import koKR from 'antd/locale/ko_KR'
import 'antd/dist/reset.css'
import './index.css'
import {AddressPopupProvider} from '@/address/AddressPopupProvider'
import App from './App'

const queryClient = new QueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ConfigProvider locale={koKR}>
        <AntdApp>
          <AddressPopupProvider>
            <App />
          </AddressPopupProvider>
        </AntdApp>
      </ConfigProvider>
    </QueryClientProvider>
  </StrictMode>,
)
