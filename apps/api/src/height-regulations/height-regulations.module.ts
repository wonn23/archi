import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {LawOpenApiModule} from '@/legal/law-open-api/law-open-api.module'
import {BuildingOrdinanceClause} from '@/regulation-limits/entities/building-ordinance-clause.entity'
import {VworldModule} from '@/vworld/vworld.module'
import {HeightRegulationSnapshot} from './entities/height-regulation-snapshot.entity'
import {HeightRegulationsController} from './height-regulations.controller'
import {HeightRegulationsService} from './height-regulations.service'

@Module({
  imports: [
    VworldModule,
    LawOpenApiModule,
    TypeOrmModule.forFeature([
      BuildingOrdinanceClause,
      HeightRegulationSnapshot,
    ]),
  ],
  controllers: [HeightRegulationsController],
  providers: [HeightRegulationsService],
})
export class HeightRegulationsModule {}
