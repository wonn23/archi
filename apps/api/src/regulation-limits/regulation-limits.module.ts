import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {DocumentModule} from '@/legal/document/document.module'
import {VworldModule} from '@/vworld/vworld.module'
import {BuildingOrdinanceClause} from './entities/building-ordinance-clause.entity'
import {RegulationLimitRule} from './entities/regulation-limit-rule.entity'
import {RegulationLimitsController} from './regulation-limits.controller'
import {RegulationLimitsService} from './regulation-limits.service'

@Module({
  imports: [
    VworldModule,
    DocumentModule,
    TypeOrmModule.forFeature([RegulationLimitRule, BuildingOrdinanceClause]),
  ],
  controllers: [RegulationLimitsController],
  providers: [RegulationLimitsService],
})
export class RegulationLimitsModule {}
