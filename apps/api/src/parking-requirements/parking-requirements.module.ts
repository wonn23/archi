import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {VworldModule} from '@/vworld/vworld.module'
import {ParkingRequirementRule} from './entities/parking-requirement-rule.entity'
import {ParkingRequirementsController} from './parking-requirements.controller'
import {ParkingRequirementsService} from './parking-requirements.service'

@Module({
  imports: [VworldModule, TypeOrmModule.forFeature([ParkingRequirementRule])],
  controllers: [ParkingRequirementsController],
  providers: [ParkingRequirementsService],
})
export class ParkingRequirementsModule {}
