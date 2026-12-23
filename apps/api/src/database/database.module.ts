import {Module} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import {TypeOrmModule} from '@nestjs/typeorm'

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        // Aiven 같은 외부 DB는 SSL 접속만 받으므로, CA 인증서(PEM)가 있으면 서버 인증서를 검증하며 SSL로 접속한다.
        // 한 줄로만 넣을 수 있는 환경에서는 줄바꿈을 \n으로 적어도 되게 한다.
        const sslCa = configService
          .get<string>('DB_SSL_CA')
          ?.replace(/\\n/g, '\n')

        return {
          type: 'postgres',
          host: configService.get<string>('DB_HOSTNAME'),
          port: Number(configService.get<string>('DB_PORT')),
          username: configService.get<string>('DB_USERNAME'),
          password: configService.get<string>('DB_PASSWORD'),
          database: configService.get<string>('DB_DATABASE'),
          entities: [__dirname + '/../**/*.entity.{js,ts}'],
          migrations: [__dirname + '/migrations/*.{js,ts}'],
          synchronize: configService.get<string>('DB_SYNC') === 'true',
          retryAttempts: 5,
          retryDelay: 2000,
          ssl: sslCa ? {ca: sslCa, rejectUnauthorized: true} : undefined,
          // logging: true
          // dropSchema: true,
        }
      },
    }),
  ],
})
export class DatabaseModule {}
