import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {VworldModule} from '@/vworld/vworld.module'
import {RegulationLimitRule} from './regulation-limit-rule.entity'
import {RegulationLimitsController} from './regulation-limits.controller'
import {RegulationLimitsService} from './regulation-limits.service'

@Module({
  imports: [VworldModule, TypeOrmModule.forFeature([RegulationLimitRule])],
  controllers: [RegulationLimitsController],
  providers: [RegulationLimitsService],
})
export class RegulationLimitsModule {}
