import {ReviewSiteModule} from '@/common/review/review-site.module'
import {RuleModule} from '@/rule/rule.module'
import {Module} from '@nestjs/common'
import {SetbackController} from './setback.controller'
import {SetbackService} from './setback.service'

@Module({
  imports: [ReviewSiteModule, RuleModule],
  controllers: [SetbackController],
  providers: [SetbackService],
})
export class SetbackModule {}
