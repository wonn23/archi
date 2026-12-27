import {existsSync} from 'node:fs'
import {resolve} from 'node:path'

/**
 * 서버·명령·마이그레이션이 읽을 환경 파일. 먼저 적은 파일의 값이 이긴다.
 * .env.<NODE_ENV>.legal은 스키마를 나눈 법규 DB의 접속 정보다. LEGAL_DB=false를 붙이면 읽지 않고 이전 DB에 붙는다.
 * 운영 DB에 실수로 붙지 않도록 NODE_ENV가 없으면 development로 본다.
 */
export const envFilePaths = (env = process.env) => {
  // 빌드한 뒤의 위치(dist/common)에서 apps/api를 가리킨다
  const base = resolve(
    __dirname,
    '..',
    '..',
    `.env.${env.NODE_ENV || 'development'}`,
  )
  const legal = `${base}.legal`
  return env.LEGAL_DB !== 'false' && existsSync(legal) ? [legal, base] : [base]
}
