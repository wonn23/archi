import {resolve} from 'node:path'
import {Module} from '@nestjs/common'
import {ConfigModule} from '@nestjs/config'
import {AddressModule} from './address/address.module'

@Module({
  imports: [
    // turbo·pnpm은 패키지 폴더(apps/api)에서 실행하므로 저장소 루트의 .env를 읽는다.
    ConfigModule.forRoot({isGlobal: true, envFilePath: resolve(process.cwd(), '../../.env')}),
    AddressModule,
  ],
})
export class AppModule {}
