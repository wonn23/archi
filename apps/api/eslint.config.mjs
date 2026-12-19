import js from '@eslint/js'
import {defineConfig, globalIgnores} from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default defineConfig(globalIgnores(['dist']), {
  files: ['**/*.ts'],
  extends: [js.configs.recommended, tseslint.configs.recommended],
  languageOptions: {
    globals: globals.node,
    // 모노레포에서 tsconfig를 찾는 기준을 이 앱 폴더로 고정한다.
    parserOptions: {tsconfigRootDir: import.meta.dirname},
  },
  rules: {
    // any를 허용한다.
    '@typescript-eslint/no-explicit-any': 'off',
    // _로 시작하는 인자는 쓰지 않아도 된다(목 함수의 시그니처 맞춤용).
    '@typescript-eslint/no-unused-vars': [
      'error',
      {argsIgnorePattern: '^_'},
    ],
  },
})
