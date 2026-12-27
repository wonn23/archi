import {resolve} from 'node:path'

/**
 * 서버·명령·마이그레이션이 읽을 환경 파일.
 * 운영 DB에 실수로 붙지 않도록 NODE_ENV가 없으면 development로 본다.
 */
export const envFilePath = (env = process.env) =>
  // 빌드한 뒤의 위치(dist/common)에서 apps/api를 가리킨다
  resolve(__dirname, '..', '..', `.env.${env.NODE_ENV || 'development'}`)
