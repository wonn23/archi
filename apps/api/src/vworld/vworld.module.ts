import {Module} from '@nestjs/common'
import {VworldController} from './vworld.controller'
import {VworldService} from './vworld.service'

@Module({
  controllers: [VworldController],
  providers: [VworldService],
  exports: [VworldService],
})
export class VworldModule {}
