import {
  integrated,
  localOnly,
  localOrigin,
  localRequest,
} from '@/legal/integrated/settings'
import {integratedValidation} from '@/legal/integrated/integrated.module'
import {AppModule} from '@/app.module'
import helmet from '@fastify/helmet'
import multipart, {type MultipartFile} from '@fastify/multipart'
import {
  ClassSerializerInterceptor,
  RequestMethod,
  ValidationPipe,
} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import {NestFactory, Reflector} from '@nestjs/core'
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from '@nestjs/platform-fastify'
import {DocumentBuilder, OpenAPIObject, SwaggerModule} from '@nestjs/swagger'
import {Logger} from 'nestjs-pino'
import path from 'node:path'

const FILE_SIZE_LIMIT = 50 * 1024 * 1024 // 50MB

const bootstrap = async () => {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
    {bufferLogs: true},
  )

  const logger = app.get(Logger)
  app.useLogger(logger)

  const configService = app.get(ConfigService)

  const local = localOnly()
  if (integrated())
    app
      .getHttpAdapter()
      .getInstance()
      .addHook('onRequest', async (request, reply) => {
        if (local && !localRequest(request.headers))
          return reply.code(403).send({})
        if (request.url.startsWith('/api/legal/'))
          reply.header('Cache-Control', 'no-store')
      })
  app.enableCors({
    origin: local ? localOrigin : '*',
  })

  // 필드와 파일을 @Body() DTO로 받을 수 있게하는 설정
  await app.register(multipart, {
    attachFieldsToBody: 'keyValues',
    limits: {fileSize: FILE_SIZE_LIMIT},
    async onFile(part: MultipartFile & {value?: unknown}) {
      part.value = {
        filename: part.filename,
        ext: path.extname(part.filename).slice(1).toLowerCase(),
        buffer: await part.toBuffer(),
      }
    },
  })

  app.useStaticAssets({
    root: path.join(__dirname, '../public'),
  })

  if (process.env.NODE_ENV !== 'development') {
    await app.register(helmet, {
      contentSecurityPolicy: {
        directives: {
          defaultSrc: [`'self'`],
          styleSrc: [`'self'`, `'unsafe-inline'`],
          imgSrc: [`'self'`, 'data:', 'validator.swagger.io'],
          scriptSrc: [`'self'`, `https: 'unsafe-inline'`],
        },
      },
    })
  }

  app.setGlobalPrefix('api', {
    exclude: [{path: '/', method: RequestMethod.GET}],
  })
  app.useGlobalPipes(
    integrated()
      ? integratedValidation()
      : new ValidationPipe({transform: true, whitelist: true}),
  )
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)))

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
  await app.listen(port, local ? '127.0.0.1' : '0.0.0.0')
  logger.log(`Swagger API 문서 주소: http://localhost:${port}/document`)
}

void bootstrap()
