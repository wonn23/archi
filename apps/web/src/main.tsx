import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import {QueryClientProvider} from '@tanstack/react-query'
import {StyleProvider} from '@ant-design/cssinjs'
import {App as AntdApp, ConfigProvider} from 'antd'
import koKR from 'antd/locale/ko_KR'
import 'd2coding/d2coding-full.css'
import './index.css'
import App from './App'
import {BrowserRouter} from 'react-router'
import ModalProvider from '@/components/ModalProvider'
import {ReactQueryDevtools} from '@tanstack/react-query-devtools'
import {queryClient} from '@/lib/queryClient'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <StyleProvider layer>
        <ConfigProvider
          locale={koKR}
          theme={{
            components: {
              Form: {
                itemMarginBottom: 0,
              },
            },
          }}
        >
          <AntdApp>
            <ModalProvider>
              <BrowserRouter>
                <App />
              </BrowserRouter>
            </ModalProvider>
            <ReactQueryDevtools initialIsOpen={false} />
          </AntdApp>
        </ConfigProvider>
      </StyleProvider>
    </QueryClientProvider>
  </StrictMode>,
)
