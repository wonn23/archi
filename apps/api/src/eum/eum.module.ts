import {Module} from '@nestjs/common'
import {EumController} from './eum.controller'
import {EumService} from './eum.service'

@Module({
  controllers: [EumController],
  providers: [EumService],
  exports: [EumService],
})
export class EumModule {}
