import {VworldModule} from '@/vworld/vworld.module'
import {RuleModule} from '@/rule/rule.module'
import {Module} from '@nestjs/common'
import {ParkingRequirementsController} from './parking-requirements.controller'
import {ParkingRequirementsService} from './parking-requirements.service'

@Module({
  imports: [VworldModule, RuleModule],
  controllers: [ParkingRequirementsController],
  providers: [ParkingRequirementsService],
})
export class ParkingRequirementsModule {}
