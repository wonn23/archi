import {defineConfig} from 'vitest/config'

// tsconfig.json의 paths(@/*)를 테스트에서도 해석한다
export default defineConfig({
  resolve: {tsconfigPaths: true},
})
