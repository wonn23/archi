import 'reflect-metadata'
import {Module, ValidationPipe} from '@nestjs/common'
import {NestFactory} from '@nestjs/core'
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from '@nestjs/platform-fastify'
import {afterAll, beforeAll, describe, expect, it} from 'vitest'
import {JusoController} from './juso.controller'
import {JusoService} from './juso.service'

@Module({
  controllers: [JusoController],
  providers: [{provide: JusoService, useValue: {}}],
})
class TestModule {}

const RESULT = {
  roadAddrPart1: '서울특별시 종로구 세종대로 209',
  roadAddrPart2: '(세종로)',
  jibunAddr: '서울특별시 종로구 세종로 1-68',
  zipNo: '03171',
  bdNm: '정부서울청사',
  bdMgtSn: '1111011900100010068000001',
  admCd: '1111011900',
  mtYn: '0',
  lnbrMnnm: '1',
  lnbrSlno: '68',
}

describe('주소 팝업 결과 수신', () => {
  let app: NestFastifyApplication

  beforeAll(async () => {
    app = await NestFactory.create<NestFastifyApplication>(
      TestModule,
      new FastifyAdapter(),
      {logger: false},
    )
    // main.ts의 전역 설정과 같다
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    )
    await app.init()
  })

  afterAll(() => app.close())

  const post = (fields: Record<string, string>) =>
    app.inject({
      method: 'POST',
      url: '/addresses/popup',
      headers: {'content-type': 'application/x-www-form-urlencoded'},
      payload: new URLSearchParams(fields).toString(),
    })

  it('juso가 쓰지 않는 항목을 함께 보내도 주소를 돌려준다', async () => {
    const response = await post({
      ...RESULT,
      inputYn: 'Y',
      roadFullAddr: '서울특별시 종로구 세종대로 209 (세종로)',
    })
    expect(response.statusCode).toBe(201)
    expect(response.body).toContain('1111011900100010068')
  })

  it('필요한 항목의 형식이 틀리면 거절한다', async () => {
    const response = await post({...RESULT, admCd: '11110'})
    expect(response.statusCode).toBe(400)
  })
})
