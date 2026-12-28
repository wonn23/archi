import 'reflect-metadata'
import {ConfigService} from '@nestjs/config'
import {TypeOrmModule} from '@nestjs/typeorm'
import {afterEach, beforeAll, expect, it, vi} from 'vitest'
import {runCommand} from '@/common/run-command'

vi.mock('dotenv', async (importOriginal) => ({
  ...(await importOriginal<typeof import('dotenv')>()),
  config: () => ({}),
}))

const env = {
  NODE_ENV: 'development',
  DB_HOSTNAME: '127.0.0.1',
  DB_PORT: '5433',
  DB_DATABASE: 'archi',
  DB_USERNAME: 'root',
  DB_PASSWORD: '시험',
  DB_SYNC: 'true',
}

afterEach(() => {
  vi.unstubAllEnvs()
})

let options: (config: ConfigService) => unknown
beforeAll(async () => {
  const spy = vi.spyOn(TypeOrmModule, 'forRootAsync')
  await import('./database.module.js')
  options = spy.mock.calls[0]![0].useFactory!
  spy.mockRestore()
})

it('서버와 CLI는 같은 엔티티 설정을 쓰고 개발 서버만 동기화한다', async () => {
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value)
  const {default: cli} = await vi.importActual<
    typeof import('./typeorm-cli.config')
  >('./typeorm-cli.config')
  expect(cli.options.synchronize).toBe(false)
  expect(await options(new ConfigService(env))).toMatchObject({
    ...cli.options,
    synchronize: true,
  })
  expect(
    await options(new ConfigService({...env, DB_SYNC: 'false'})),
  ).toMatchObject({synchronize: false})
})

it('운영 서버는 SSL을 사용하고 동기화하지 않는다', async () => {
  expect(
    await options(
      new ConfigService({
        ...env,
        NODE_ENV: 'production',
        DB_HOSTNAME: 'db.example.org',
      }),
    ),
  ).toMatchObject({
    ssl: {rejectUnauthorized: false},
    synchronize: false,
  })
})

it('개발 서버는 지정된 로컬 DB 외의 접속을 거부한다', async () => {
  expect(() =>
    options(new ConfigService({...env, DB_DATABASE: 'archi_dev'})),
  ).toThrow('로컬 archi DB')
})

it('수집 명령에서는 환경 변수로 동기화를 켤 수 없다', async () => {
  vi.stubEnv('DB_SYNC', 'true')
  await runCommand([], async (app) => {
    expect(app.get(ConfigService).get('DB_SYNC')).toBe('false')
  })
})
