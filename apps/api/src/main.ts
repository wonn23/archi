import {AppModule} from '@/app.module'
import {FejlExceptionFilter} from '@/common/errors/fejl-exception.filter'
import multipart, {ajvFilePlugin, type MultipartFile} from '@fastify/multipart'
import {
  ClassSerializerInterceptor,
  RequestMethod,
  ValidationPipe,
} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import {HttpAdapterHost, NestFactory, Reflector} from '@nestjs/core'
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from '@nestjs/platform-fastify'
import {DocumentBuilder, OpenAPIObject, SwaggerModule} from '@nestjs/swagger'
import {Logger} from 'nestjs-pino'
import path from 'node:path'

const FILE_SIZE_LIMIT = 50 * 1024 * 1024 // 50MB

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({
      bodyLimit: FILE_SIZE_LIMIT, // multipart가 아닌 요청의 최대 크기
      ajv: {
        plugins: [ajvFilePlugin],
      },
    }),
    {bufferLogs: true}, // 로거가 연결되기 전 로그도 pino로 내보낸다
  )

  const logger = app.get(Logger)
  app.useLogger(logger)

  const configService = app.get(ConfigService)

  // 필드와 파일을 req.body의 일반 객체로 넣어 @Body()와 DTO 검증으로 받는다.
  // 필드 값은 모두 문자열이므로 숫자는 DTO에서 @Type(() => Number)로 변환한다.
  await app.register(multipart, {
    attachFieldsToBody: 'keyValues',
    limits: {fileSize: FILE_SIZE_LIMIT},
    async onFile(part: MultipartFile & {value?: unknown}) {
      // keyValues 모드에서는 part.value가 body[필드 이름]이 된다.
      // 스트림을 끝까지 읽어야 요청 처리가 이어진다.
      part.value = {
        filename: part.filename,
        mimetype: part.mimetype,
        buffer: await part.toBuffer(),
      }
    },
  })

  app.useStaticAssets({
    root: path.join(__dirname, '../public'),
  })

  // 서버 주소(/)로 들어오면 동작 중 문구를 보여 주도록 루트 경로는 /api 접두사에서 뺀다.
  app.setGlobalPrefix('api', {exclude: [{path: '/', method: RequestMethod.GET}]})
  app.useGlobalPipes(new ValidationPipe({transform: true, whitelist: true}))
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)))
  app.useGlobalFilters(new FejlExceptionFilter(app.get(HttpAdapterHost)))

  const swaggerConfig = new DocumentBuilder()
    .setTitle('ARCHI API')
    .setDescription('ARCHI API DOCUMENT')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
      'access-token',
    )
    .build()

  const document: OpenAPIObject = SwaggerModule.createDocument(
    app,
    swaggerConfig,
  )

  document.security = [{'access-token': []}]

  SwaggerModule.setup('document', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: 'none',
      filter: true,
      showRequestDuration: true,
    },
  })

  const port = Number(configService.get('PORT')) || 8000
  await app.listen(port ?? 8000, '0.0.0.0')
  logger.log(`Swagger API 문서 주소: http://localhost:${port}/document`)
}

void bootstrap()
