import {defineConfig} from 'vitest/config'

// tsconfig.json의 paths(@/*)를 테스트에서도 해석한다. 변환 로직만 시험하므로 DOM 환경은 쓰지 않는다.
export default defineConfig({
  resolve: {tsconfigPaths: true},
})
