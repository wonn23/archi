import {ReviewSiteModule} from '@/common/review/review-site.module'
import {LawQueryModule} from '@/law/law-query.module'
import {RuleModule} from '@/rule/rule.module'
import {Module} from '@nestjs/common'
import {BuildingUseController} from './building-use.controller'
import {BuildingUseService} from './building-use.service'

@Module({
  imports: [ReviewSiteModule, LawQueryModule, RuleModule],
  controllers: [BuildingUseController],
  providers: [BuildingUseService],
})
export class BuildingUseModule {}
