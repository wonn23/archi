import {Module} from '@nestjs/common'
import {RuleModule} from '@/rule/rule.module'
import {VworldModule} from '@/vworld/vworld.module'
import {RegulationLimitsController} from './regulation-limits.controller'
import {RegulationLimitsService} from './regulation-limits.service'

@Module({
  imports: [VworldModule, RuleModule],
  controllers: [RegulationLimitsController],
  providers: [RegulationLimitsService],
})
export class RegulationLimitsModule {}
