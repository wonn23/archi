import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {LawModule} from '@/law/law.module'
import {OrdinanceModule} from '@/ordinance/ordinance.module'
import {BuildingOrdinanceClause} from '@/regulation-limits/entities/building-ordinance-clause.entity'
import {VworldModule} from '@/vworld/vworld.module'
import {HeightRegulationSnapshot} from './entities/height-regulation-snapshot.entity'
import {HeightRegulationsController} from './height-regulations.controller'
import {HeightRegulationsService} from './height-regulations.service'

@Module({
  imports: [
    VworldModule,
    LawModule,
    OrdinanceModule,
    TypeOrmModule.forFeature([
      BuildingOrdinanceClause,
      HeightRegulationSnapshot,
    ]),
  ],
  controllers: [HeightRegulationsController],
  providers: [HeightRegulationsService],
})
export class HeightRegulationsModule {}
