import {Module} from '@nestjs/common'
import {DataGoController} from './data-go.controller'
import {DataGoService} from './data-go.service'

@Module({
  controllers: [DataGoController],
  providers: [DataGoService],
  exports: [DataGoService],
})
export class DataGoModule {}
