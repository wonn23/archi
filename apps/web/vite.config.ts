import {existsSync} from 'node:fs'
import {resolve} from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import {defineConfig, loadEnv} from 'vite'

export default defineConfig(({command, mode}) => {
  // 배포는 빌드할 때 LEGAL_DB=true로 켠다. 개발은 api가 법규 DB에 붙을 때 함께 켜지고 LEGAL_DB=false로 끈다.
  const {LEGAL_DB} = loadEnv(mode, import.meta.dirname, 'LEGAL_DB')
  const apiEnv = resolve(import.meta.dirname, '../api/.env.development.legal')
  const legalDb =
    LEGAL_DB === 'true' ||
    (command === 'serve' && LEGAL_DB !== 'false' && existsSync(apiEnv))

  return {
    plugins: [react(), tailwindcss()],
    define: {
      'import.meta.env.LEGAL_DB': JSON.stringify(legalDb),
    },
    resolve: {tsconfigPaths: true},
    server: {
      host: 'localhost',
      port: 5173,
      strictPort: true,
      proxy: {'/api': 'http://127.0.0.1:8000'},
    },
  }
})
