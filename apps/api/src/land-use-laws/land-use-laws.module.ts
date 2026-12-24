import {Module} from '@nestjs/common'
import {DataGoModule} from '@/data-go/data-go.module'
import {EumModule} from '@/eum/eum.module'
import {LandUseLawsController} from './land-use-laws.controller'
import {LandUseLawsService} from './land-use-laws.service'

@Module({
  imports: [DataGoModule, EumModule],
  controllers: [LandUseLawsController],
  providers: [LandUseLawsService],
})
export class LandUseLawsModule {}
