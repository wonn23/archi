import js from '@eslint/js'
import pluginQuery from '@tanstack/eslint-plugin-query'
import reactHooks from 'eslint-plugin-react-hooks'
import {reactRefresh} from 'eslint-plugin-react-refresh'
import {defineConfig, globalIgnores} from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default defineConfig(globalIgnores(['dist']), {
  files: ['**/*.{ts,tsx}'],
  extends: [
    js.configs.recommended,
    tseslint.configs.recommended,
    reactHooks.configs.flat.recommended,
    reactRefresh.configs.vite(),
    pluginQuery.configs['flat/recommended'],
  ],
  languageOptions: {
    globals: globals.browser,
    // 모노레포에서 tsconfig를 찾는 기준을 이 앱 폴더로 고정한다.
    parserOptions: {tsconfigRootDir: import.meta.dirname},
  },
  rules: {
    // any를 허용한다.
    '@typescript-eslint/no-explicit-any': 'off',
  },
})
