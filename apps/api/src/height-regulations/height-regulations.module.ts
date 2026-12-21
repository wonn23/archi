import {Module} from '@nestjs/common'
import {LawModule} from '@/law/law.module'
import {OrdinanceModule} from '@/ordinance/ordinance.module'
import {VworldModule} from '@/vworld/vworld.module'
import {HeightRegulationsController} from './height-regulations.controller'
import {HeightRegulationsService} from './height-regulations.service'

@Module({
  imports: [VworldModule, LawModule, OrdinanceModule],
  controllers: [HeightRegulationsController],
  providers: [HeightRegulationsService],
})
export class HeightRegulationsModule {}
