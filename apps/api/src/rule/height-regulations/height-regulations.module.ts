import {LawQueryModule} from '@/law/law-query.module'
import {RuleModule} from '@/rule/rule.module'
import {VworldModule} from '@/vworld/vworld.module'
import {Module} from '@nestjs/common'
import {HeightRegulationsController} from './height-regulations.controller'
import {HeightRegulationsService} from './height-regulations.service'

@Module({
  imports: [VworldModule, LawQueryModule, RuleModule],
  controllers: [HeightRegulationsController],
  providers: [HeightRegulationsService],
})
export class HeightRegulationsModule {}
